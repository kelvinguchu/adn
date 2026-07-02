import 'dotenv/config'
import textToSpeech from '@google-cloud/text-to-speech'

const client = new textToSpeech.TextToSpeechClient({
  projectId: process.env.GOOGLE_APPLICATION_PROJECT_ID,
  credentials: {
    client_email: process.env.GOOGLE_CLIENT_EMAIL,
    private_key: process.env.GOOGLE_APPLICATION_PRIVATE_KEY,
  },
})

export async function generateAudioFromText(textToSynthesize) {
  const request = {
    input: { text: textToSynthesize },
    voice: {
      languageCode: 'en-US',
      name: 'en-US-Chirp-HD-F',
    },
    audioConfig: { audioEncoding: 'LINEAR16' },
  }

  try {
    const [response] = await client.synthesizeSpeech(request)

    return response.audioContent 
  } catch (error) {
    console.error('Error synthesizing speech:', error)
    throw error 
  }
}

