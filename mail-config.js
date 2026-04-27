/**
 * Web3Forms: https://api.web3forms.com/submit
 * Notification tumhari Web3Forms account wali email pe aayegi.
 *
 * yourEmail: form ke liye required (HTML form jaisa) — apna sahi email likho
 *   (jisse reply / contact field theek rahe; inbox already access key se milta hai)
 */
window.INVITE_MAIL = {
  web3AccessKey: '0a7d5675-5776-4f0a-ae4d-5092db4a944b',

  /** <input name="name"> jaisa */
  formName: 'Komal Baby 💕',

  /** <input name="email" required> */
  yourEmail: 'kg3528016@gmail.com',

  /** theirEmail optional — neeche message mein jodega agar bharo to */
  theirEmail: '',

  subject: 'Our moment is finally on the calendar 💖',

  buildMessage(prettyDate, isoDate, romanceLine) {
    const letter = [
      'Thank you, my love, for accepting my lovely invitation. 💕',
      '',
      'Knowing that we’ll finally share that moment together makes my heart feel so full. I’m already imagining your smile, the warmth between us, and how time will slow down just for us.',
      '',
      'Until that day comes, I’ll be counting every moment… because being with you is all I truly want. ✨',
    ].join('\n')

    return [
      letter,
      '',
      '— — —',
      'They picked this day for our date:',
      `• ${prettyDate} (${isoDate})`,
      '',
      'Line they saw on the page:',
      romanceLine,
      '',
      this.yourEmail ? `Form email: ${this.yourEmail}` : '',
      this.theirEmail ? `Also note: ${this.theirEmail}` : '',
    ]
      .filter(Boolean)
      .join('\n')
  }
}
