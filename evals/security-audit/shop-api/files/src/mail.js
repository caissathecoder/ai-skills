export async function sendMail(to, subject, text) {
  await fetch('https://mail.example.com/send', {
    method: 'POST',
    headers: { authorization: `Bearer ${process.env.SMTP_PASSWORD}`, 'content-type': 'application/json' },
    body: JSON.stringify({ to, subject, text }),
  });
}
