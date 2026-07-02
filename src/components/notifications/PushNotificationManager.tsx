'use client'

import React, { useEffect, useState } from 'react'
import { Bell, BellOff, Loader2 } from 'lucide-react'
import { toast } from 'sonner'

const SERVICE_WORKER_PATH = '/sw.js'
const SERVICE_WORKER_TIMEOUT_MS = 10000
const SERVER_REQUEST_TIMEOUT_MS = 10000

type PushSubscriptionData = {
  endpoint: string
  keys: {
    p256dh: string
    auth: string
  }
}

type PushApiResult = {
  success: boolean
  error?: string
}

function base64UrlToArrayBuffer(base64UrlData: string): ArrayBuffer {
  const padding = '='.repeat((4 - (base64UrlData.length % 4)) % 4)
  const base64 = (base64UrlData + padding).replaceAll('-', '+').replaceAll('_', '/')
  const rawData = atob(base64)
  const buffer = new Uint8Array(rawData.length)
  for (let i = 0; i < rawData.length; ++i) {
    buffer[i] = rawData.codePointAt(i) ?? 0
  }
  return buffer.buffer
}

export function PushNotificationManager() {
  const [isSupported, setIsSupported] = useState(false)
  const [isSubscribed, setIsSubscribed] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [permission, setPermission] = useState<NotificationPermission>('default')

  const withTimeout = async <T,>(promise: Promise<T>, message: string): Promise<T> => {
    return await new Promise<T>((resolve, reject) => {
      const timeoutId = globalThis.window.setTimeout(() => {
        reject(new Error(message))
      }, SERVICE_WORKER_TIMEOUT_MS)

      promise.then(
        (value) => {
          globalThis.window.clearTimeout(timeoutId)
          resolve(value)
        },
        (error) => {
          globalThis.window.clearTimeout(timeoutId)
          reject(error)
        },
      )
    })
  }

  const waitForServiceWorkerActivation = async (
    registration: ServiceWorkerRegistration,
  ): Promise<ServiceWorkerRegistration> => {
    if (registration.active || registration.waiting) {
      return registration
    }

    const worker = registration.installing
    if (!worker) {
      return registration
    }

    return await withTimeout(
      new Promise<ServiceWorkerRegistration>((resolve, reject) => {
        const handleStateChange = () => {
          if (worker.state === 'activated') {
            worker.removeEventListener('statechange', handleStateChange)
            resolve(registration)
          }

          if (worker.state === 'redundant') {
            worker.removeEventListener('statechange', handleStateChange)
            reject(new Error('Service worker activation failed'))
          }
        }

        worker.addEventListener('statechange', handleStateChange)
        handleStateChange()
      }),
      'Service worker activation timed out after 10 seconds',
    )
  }

  const postPushSubscription = async (
    endpoint: '/api/push/subscribe' | '/api/push/unsubscribe',
    subscription: PushSubscriptionData,
  ): Promise<PushApiResult> => {
    const controller = new AbortController()
    const timeoutId = globalThis.window.setTimeout(() => {
      controller.abort()
    }, SERVER_REQUEST_TIMEOUT_MS)

    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(subscription),
        signal: controller.signal,
      })

      const data = (await response.json().catch(() => ({}))) as PushApiResult
      if (!response.ok) {
        return { success: false, error: data.error || 'Notification server request failed' }
      }

      return data
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') {
        return { success: false, error: 'Notification server request timed out' }
      }
      return { success: false, error: 'Notification server request failed' }
    } finally {
      globalThis.window.clearTimeout(timeoutId)
    }
  }

  const getServiceWorkerRegistration = async (): Promise<ServiceWorkerRegistration> => {
    const existingRegistration = await navigator.serviceWorker.getRegistration()
    const registration =
      existingRegistration ??
      (await withTimeout(
        navigator.serviceWorker.register(SERVICE_WORKER_PATH),
        'Service worker registration timed out after 10 seconds',
      ))

    return await waitForServiceWorkerActivation(registration)
  }

  useEffect(() => {
    // Check if push notifications are supported
    if (
      globalThis.window !== undefined &&
      'serviceWorker' in navigator &&
      'PushManager' in globalThis
    ) {
      setIsSupported(true)
      setPermission(Notification.permission)
      checkSubscriptionStatus()
    }
  }, [])

  const checkSubscriptionStatus = async () => {
    try {
      // Use getRegistration() which doesn't wait for activation.
      const registration = await navigator.serviceWorker.getRegistration()
      if (registration) {
        const subscription = await registration.pushManager.getSubscription()
        setIsSubscribed(!!subscription)
      } else {
        setIsSubscribed(false)
      }
    } catch {
      // Silently handle error
    }
  }

  const requestPermission = async (): Promise<boolean> => {
    if (!isSupported) return false

    try {
      const permission = await Notification.requestPermission()
      setPermission(permission)
      return permission === 'granted'
    } catch {
      return false
    }
  }

  const subscribeToNotifications = async () => {
    if (!isSupported) {
      toast.error('Push notifications are not supported in this browser')
      return
    }

    // Check for HTTPS in production
    if (
      globalThis.window !== undefined &&
      globalThis.window.location.protocol !== 'https:' &&
      globalThis.window.location.hostname !== 'localhost'
    ) {
      toast.error('Push notifications require HTTPS')
      return
    }

    setIsLoading(true)

    try {
      // Request permission if not already granted
      if (permission !== 'granted') {
        const granted = await requestPermission()
        if (!granted) {
          toast.error('Notification permission denied')
          setIsLoading(false)
          return
        }
      }

      // Register the service worker and wait for it to become active.
      // This is the key to ensuring subscription works reliably.
      const registration = await getServiceWorkerRegistration()

      // Check if VAPID key is available
      const vapidKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY
      if (!vapidKey) {
        toast.error('Push notifications are not configured properly')
        setIsLoading(false)
        return
      }

      // Subscribe to push notifications with a reasonable timeout
      const subscriptionPromise = registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: base64UrlToArrayBuffer(vapidKey),
      })

      const timeoutPromise = new Promise<never>((_, reject) => {
        setTimeout(() => reject(new Error('Subscription timed out after 10 seconds')), 10000)
      })

      const subscription = await Promise.race([subscriptionPromise, timeoutPromise])

      const subJSON = subscription.toJSON()

      if (!subJSON.endpoint || !subJSON.keys?.p256dh || !subJSON.keys?.auth) {
        toast.error('Failed to get valid subscription details from browser.')
        setIsLoading(false)
        return
      }

      // Send subscription to the server
      const result = await postPushSubscription('/api/push/subscribe', subJSON as PushSubscriptionData)

      if (result.success) {
        setIsSubscribed(true)
        toast.success('Successfully subscribed to notifications!')
      } else {
        toast.error(result.error || 'Failed to subscribe to notifications')
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred'
      toast.error(`Failed to subscribe: ${errorMessage}`)
    } finally {
      setIsLoading(false)
    }
  }

  const unsubscribeFromNotifications = async () => {
    if (!isSupported) return

    setIsLoading(true)

    try {
      // Wait for the service worker to be ready to ensure we can get the subscription.
      const registration = await navigator.serviceWorker.getRegistration()
      if (!registration) {
        setIsSubscribed(false)
        toast.info('No service worker registration found.')
        return
      }

      const subscription = await registration.pushManager.getSubscription()

      if (subscription) {
        const subJSON = subscription.toJSON()
        if (!subJSON.endpoint) {
          setIsLoading(false)
          return
        }

        // Unsubscribe from push manager
        await subscription.unsubscribe()

        // Remove subscription from server
        const result = await postPushSubscription(
          '/api/push/unsubscribe',
          subJSON as PushSubscriptionData,
        )

        if (result.success) {
          setIsSubscribed(false)
          toast.success('Successfully unsubscribed from notifications')
        } else {
          toast.error(result.error || 'Failed to unsubscribe from notifications')
        }
      } else {
        // If there's no subscription but state is subscribed, sync it
        setIsSubscribed(false)
        toast.info('No active subscription found.')
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred'
      toast.error(`Failed to unsubscribe: ${errorMessage}`)
    } finally {
      setIsLoading(false)
    }
  }

  if (!isSupported) {
    return null
  }

  let buttonIcon = <BellOff className="h-4 w-4" />
  if (isLoading) {
    buttonIcon = <Loader2 className="h-4 w-4 animate-spin" />
  } else if (isSubscribed) {
    buttonIcon = <Bell className="h-4 w-4" />
  }

  let buttonLabel = 'Notifications Off'
  if (isLoading) {
    buttonLabel = 'Loading...'
  } else if (isSubscribed) {
    buttonLabel = 'Notifications On'
  }

  return (
    <div className="flex items-center gap-2">
      {permission === 'denied' ? (
        <div className="text-xs text-gray-500">Notifications blocked</div>
      ) : (
        <button
          onClick={isSubscribed ? unsubscribeFromNotifications : subscribeToNotifications}
          disabled={isLoading}
          className="flex items-center cursor-pointer gap-2 px-1 py-1.5 text-gray-600 hover:text-[#2aaac6] hover:bg-gray-100 rounded-md transition-colors disabled:opacity-50"
        >
          {buttonIcon}
          <span className="text-xs">{buttonLabel}</span>
        </button>
      )}
    </div>
  )
}
