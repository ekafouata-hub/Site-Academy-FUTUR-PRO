require('dotenv').config();
const path = require('path');
const express = require('express');
const nodemailer = require('nodemailer');

const app = express();
const port = process.env.PORT || 3000;

app.use((req, res, next) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.sendStatus(204);
  next();
});

app.use(express.json({ limit: '1mb' }));
app.use(express.static(__dirname));

app.post('/api/inscription-email', async (req, res) => {
  try {
    const nom = (req.body?.nom || '').toString().trim();
    const email = (req.body?.email || '').toString().trim();
    const telephone = (req.body?.telephone || '').toString().trim();
    const formation = (req.body?.formation || '').toString().trim();
    const createdAt = (req.body?.createdAt || new Date().toISOString()).toString();

    if (!nom || !email || !telephone || !formation) {
      return res.status(400).json({ error: 'Missing required fields.' });
    }

    const smtpHost = process.env.SMTP_HOST;
    const smtpPort = Number(process.env.SMTP_PORT || 587);
    const smtpUser = process.env.SMTP_USER;
    const smtpPass = (process.env.SMTP_PASS || '').replace(/\s+/g, '');
    const smtpSecure = process.env.SMTP_SECURE === 'true';
    const destinationEmail = process.env.TO_EMAIL || 'ekafouata@gmail.com';
    const configuredFrom = (process.env.FROM_EMAIL || '').trim();
    const senderEmail =
      !configuredFrom || configuredFrom.toLowerCase().includes('votre_adresse') ? smtpUser : configuredFrom;

    if (!smtpHost || !smtpUser || !smtpPass) {
      return res.status(500).json({
        error: 'SMTP is not configured. Set SMTP_HOST, SMTP_USER, SMTP_PASS in .env.'
      });
    }

    const transporter = nodemailer.createTransport({
      host: smtpHost,
      port: smtpPort,
      secure: smtpSecure,
      auth: {
        user: smtpUser,
        pass: smtpPass
      }
    });

    await transporter.verify();

    const subject = `Nouvelle inscription FUTURPRO - ${nom}`;
    const text = [
      'Nouvelle inscription recue:',
      `Nom: ${nom}`,
      `Email: ${email}`,
      `Telephone: ${telephone}`,
      `Formation: ${formation}`,
      `Date: ${createdAt}`
    ].join('\n');

    const html = `
      <h2>Nouvelle inscription FUTURPRO</h2>
      <p><strong>Nom:</strong> ${nom}</p>
      <p><strong>Email:</strong> ${email}</p>
      <p><strong>Telephone:</strong> ${telephone}</p>
      <p><strong>Formation:</strong> ${formation}</p>
      <p><strong>Date:</strong> ${createdAt}</p>
    `;

    await transporter.sendMail({
      from: senderEmail,
      to: destinationEmail,
      subject,
      text,
      html,
      replyTo: email
    });

    res.json({ ok: true });
  } catch (error) {
    console.error('Inscription email error:', error);
    if (error && error.code === 'EAUTH') {
      return res.status(500).json({ error: 'SMTP authentication failed. Verify SMTP_USER and SMTP_PASS.' });
    }
    if (error && error.code === 'ESOCKET') {
      return res.status(500).json({ error: 'SMTP connection failed. Verify SMTP_HOST, SMTP_PORT and SMTP_SECURE.' });
    }
    const detailed = error?.response || error?.message || 'Internal server error.';
    res.status(500).json({ error: detailed });
  }
});

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`);
});
