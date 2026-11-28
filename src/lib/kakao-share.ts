type KakaoSdk = {
  init: (key: string) => void
  isInitialized: () => boolean
  Share?: {
    sendScrap: (options: { requestUrl: string }) => unknown
  }
}

type KakaoShareSdk = KakaoSdk & { Share: NonNullable<KakaoSdk['Share']> }

function hasShare(sdk: KakaoSdk): sdk is KakaoShareSdk {
  return typeof sdk.Share?.sendScrap === 'function'
}

const sdkUrl = 'https://t1.kakaocdn.net/kakao_js_sdk/2.8.5/kakao.min.js'
export const kakaoShareKey = import.meta.env.VITE_KAKAO_SHARE_APP_KEY?.trim() || import.meta.env.VITE_KAKAO_MAP_APP_KEY?.trim()

let sdkPromise: Promise<KakaoShareSdk> | undefined

export function loadKakaoShare() {
  if (sdkPromise) return sdkPromise

  sdkPromise = new Promise<KakaoShareSdk>((resolve, reject) => {
    const browser = window as Window & { Kakao?: KakaoSdk }
    const initialize = () => {
      try {
        const sdk = browser.Kakao
        if (!sdk || !kakaoShareKey) throw new Error('Kakao SDK or JavaScript key is unavailable')
        if (!sdk.isInitialized()) sdk.init(kakaoShareKey)
        if (!hasShare(sdk)) throw new Error('Kakao Share is unavailable')
        resolve(sdk)
      } catch (error) {
        reject(error)
      }
    }

    if (typeof browser.Kakao?.init === 'function') {
      initialize()
      return
    }

    const script = document.createElement('script')
    script.src = sdkUrl
    script.integrity = 'sha384-v6JKY3z4FUkWq21oZDHZe74YvuPk/WUrVLrDHTBojHXClOSa3iXy7sCXPY1jkFbj'
    script.crossOrigin = 'anonymous'
    script.onload = initialize
    script.onerror = () => {
      script.remove()
      reject(new Error('Kakao SDK failed to load'))
    }
    document.head.append(script)
  }).catch(error => {
    sdkPromise = undefined
    throw error
  })

  return sdkPromise
}
