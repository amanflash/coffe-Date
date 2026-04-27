let musicPlaying = false
let lastEmailedIso = ''

function getInviteMail() {
  return typeof window.INVITE_MAIL === 'object' && window.INVITE_MAIL
    ? window.INVITE_MAIL
    : { web3AccessKey: '', buildMessage: () => '' }
}

async function sendDateEmail(pretty, iso, romanceLine) {
  if (!iso || lastEmailedIso === iso) return
  const inv = getInviteMail()
  const key = (inv && inv.web3AccessKey) ? String(inv.web3AccessKey).trim() : ''
  if (!key) {
    return
  }
  const email = (inv.yourEmail && String(inv.yourEmail).trim()) || ''
  if (!email) {
    console.warn('[INVITE_MAIL] Apna email mail-config.js mein yourEmail mein bharo (Web3Forms ke liye required).')
    return
  }
  const message = typeof inv.buildMessage === 'function'
    ? inv.buildMessage.call(inv, pretty, iso, romanceLine)
    : `Date: ${pretty} (${iso})`
  // Web3Forms: same as <form> — access_key, name, email, message (optional subject)
  const payload = {
    access_key: key,
    name: (inv.formName && String(inv.formName).trim()) || 'Date selection',
    email,
    message: message || '(empty)',
    subject: inv.subject || 'Date selected'
  }
  try {
    const res = await fetch('https://api.web3forms.com/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(payload)
    })
    const data = await res.json().catch(() => ({}))
    if (data && data.success) lastEmailedIso = iso
  } catch (e) {
    console.error('Date email failed:', e)
  }
}

const romanceTemplates = (prettyDate) => [
    `On ${prettyDate}, the world can wait — I only want this time with you. Let’s make it slow, warm, and ours. 💕`,
    `I’ll count the days until ${prettyDate} — coffee steam, soft lights, and you across the table. That’s the kind of beautiful I’m dreaming of. ✨`,
    `Let’s turn ${prettyDate} into a little story we’ll smile about for years — laughter, good food, and that lovely feeling of “I’m so glad I’m here with you.” ☕🌷`,
    `${prettyDate} is ours now. I can’t wait to be present with you — not rushed, not distracted — just us, and a perfect, romantic night (or morning) to remember. 💫`
]

function formatSelectedDate(d) {
    return d.toLocaleDateString('en-IN', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric'
    })
}

function pickRomanceLine(prettyDate) {
    const list = romanceTemplates(prettyDate)
    let hash = 0
    for (let i = 0; i < prettyDate.length; i++) hash = ((hash << 5) - hash) + prettyDate.charCodeAt(i) | 0
    return list[Math.abs(hash) % list.length]
}

function openDatePickerUI(input) {
    if (!input) return
    const tryShowPicker = () => {
        if (typeof input.showPicker === 'function') {
            return input.showPicker()
        }
        return Promise.reject(new Error('no showPicker'))
    }
    tryShowPicker()
        .then(() => {})
        .catch(() => {
            input.focus()
            try {
                input.click()
            } catch {
                /* ignore */
            }
        })
}

function setupDatePicker() {
    const input = document.getElementById('our-date')
    const openBtn = document.getElementById('date-open-btn')
    const block = document.getElementById('date-romance')
    const line = document.getElementById('romance-line')
    if (!input || !block || !line) return

    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const minStr = today.toISOString().split('T')[0]
    input.min = minStr
    // No default value — pehle calendar, phir lovely message (sirf jab user date chune)
    input.value = ''
    block.hidden = true
    line.textContent = ''

    const show = () => {
        const v = input.value
        if (!v) {
            block.hidden = true
            return
        }
        const d = new Date(v + 'T12:00:00')
        const pretty = formatSelectedDate(d)
        const romantic = pickRomanceLine(pretty)
        line.textContent = romantic
        block.hidden = false
        void sendDateEmail(pretty, v, romantic)
    }

    input.addEventListener('change', show)
    if (openBtn) {
        openBtn.addEventListener('click', () => openDatePickerUI(input))
    }

    // Sabse pehle calendar khulwao; message change par hi
    setTimeout(() => {
        openDatePickerUI(input)
    }, 180)
}

window.addEventListener('load', () => {
    launchConfetti()
    setupDatePicker()

    // Autoplay music (works since user clicked Yes to get here)
    const music = document.getElementById('bg-music')
    music.volume = 0.3
    music.play().catch(() => {})
    musicPlaying = true
    document.getElementById('music-toggle').textContent = '🔊'
})

function launchConfetti() {
    const colors = ['#ff69b4', '#ff1493', '#ff85a2', '#ffb3c1', '#ff0000', '#ff6347', '#fff', '#ffdf00']
    const duration = 6000
    const end = Date.now() + duration

    // Initial big burst
    confetti({
        particleCount: 150,
        spread: 100,
        origin: { x: 0.5, y: 0.3 },
        colors
    })

    // Continuous side cannons
    const interval = setInterval(() => {
        if (Date.now() > end) {
            clearInterval(interval)
            return
        }

        confetti({
            particleCount: 40,
            angle: 60,
            spread: 55,
            origin: { x: 0, y: 0.6 },
            colors
        })

        confetti({
            particleCount: 40,
            angle: 120,
            spread: 55,
            origin: { x: 1, y: 0.6 },
            colors
        })
    }, 300)
}

function toggleMusic() {
    const music = document.getElementById('bg-music')
    if (musicPlaying) {
        music.pause()
        musicPlaying = false
        document.getElementById('music-toggle').textContent = '🔇'
    } else {
        music.play()
        musicPlaying = true
        document.getElementById('music-toggle').textContent = '🔊'
    }
}
