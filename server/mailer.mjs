import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import dotenv from 'dotenv';
import nodemailer from 'nodemailer';

const rootDir = process.cwd();
const envLocalPath = path.join(rootDir, '.env.local');
const envPath = path.join(rootDir, '.env');
const configFilePath = path.join(rootDir, 'server', 'smtp-config.json');

if (fs.existsSync(envLocalPath)) {
  dotenv.config({ path: envLocalPath });
}
if (fs.existsSync(envPath)) {
  dotenv.config({ path: envPath });
}

const PORT = Number(process.env.MAILER_PORT || 3001);
const DEFAULT_SENDER = 'alif.finandhita@email.unikom.ac.id';
const DEFAULT_LOGO_URL = 'https://feb.unikom.ac.id/wp-content/uploads/2025/10/logo-unikom-baru.jpeg';

function readSavedConfig() {
  try {
    if (!fs.existsSync(configFilePath)) return {};
    const raw = fs.readFileSync(configFilePath, 'utf-8');
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function writeSavedConfig(nextConfig) {
  const dir = path.dirname(configFilePath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  fs.writeFileSync(configFilePath, JSON.stringify(nextConfig, null, 2), 'utf-8');
}

function getMailConfig(overrides = {}) {
  const saved = readSavedConfig();
  const host = String(
    overrides.host ?? saved.host ?? process.env.SMTP_HOST ?? 'smtp.gmail.com'
  ).trim();
  const port = Number(
    overrides.port ?? saved.port ?? process.env.SMTP_PORT ?? 465
  );
  const secureRaw = overrides.secure ?? saved.secure ?? process.env.SMTP_SECURE;
  const secure =
    typeof secureRaw === 'boolean'
      ? secureRaw
      : typeof secureRaw === 'string' && secureRaw !== ''
      ? secureRaw === 'true'
      : port === 465;
  const user = String(
    overrides.user ?? saved.user ?? process.env.SMTP_USER ?? DEFAULT_SENDER
  ).trim();
  const rawPass =
    overrides.pass !== undefined && String(overrides.pass).trim() !== ''
      ? overrides.pass
      : saved.pass ?? process.env.SMTP_PASS ?? '';
  const pass = String(rawPass).replace(/\s+/g, '').trim();
  const fromName = String(
    overrides.fromName ?? saved.fromName ?? process.env.SMTP_FROM_NAME ?? 'Admin SIM-SKRIPSI IF UNIKOM'
  ).trim();
  const logoUrl = String(
    overrides.logoUrl ?? saved.logoUrl ?? process.env.SMTP_LOGO_URL ?? DEFAULT_LOGO_URL
  ).trim();

  return {
    host,
    port,
    secure,
    user,
    pass,
    fromName,
    logoUrl,
    updatedAt: saved.updatedAt || null,
  };
}

function sanitizeConfigForClient(cfg) {
  return {
    host: cfg.host,
    port: cfg.port,
    secure: cfg.secure,
    user: cfg.user,
    fromName: cfg.fromName,
    logoUrl: cfg.logoUrl,
    hasPassword: Boolean(cfg.pass),
    updatedAt: cfg.updatedAt || null,
  };
}

function createTransporter(cfg) {
  return nodemailer.createTransport({
    host: cfg.host,
    port: cfg.port,
    secure: cfg.secure,
    auth: {
      user: cfg.user,
      pass: cfg.pass,
    },
  });
}

function sendJson(res, statusCode, payload) {
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  });
  res.end(JSON.stringify(payload));
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
      if (raw.length > 1024 * 64) {
        reject(new Error('Payload terlalu besar.'));
      }
    });
    req.on('end', () => {
      try {
        resolve(raw ? JSON.parse(raw) : {});
      } catch {
        reject(new Error('Format JSON tidak valid.'));
      }
    });
    req.on('error', reject);
  });
}

function escapeHtml(value) {
  return String(value || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function buildEmailHeaderHtml({ gradient, title, subtitle, logoUrl }) {
  const cleanLogoUrl = String(logoUrl || '').trim();
  const logoCell = cleanLogoUrl
    ? `<td style="width: 56px; vertical-align: middle; padding-right: 14px;">
        <div style="width: 48px; height: 48px; background-color: #ffffff; border-radius: 10px; padding: 4px; box-sizing: border-box; text-align: center;">
          <img src="${escapeHtml(cleanLogoUrl)}" alt="Logo UNIKOM" width="40" height="40" style="display: block; width: 40px; height: 40px; object-fit: contain; margin: 0 auto;" />
        </div>
      </td>`
    : '';

  return `
    <div style="background: ${gradient}; padding: 20px 24px; color: #ffffff;">
      <table role="presentation" style="width: 100%; border-collapse: collapse;">
        <tr>
          ${logoCell}
          <td style="vertical-align: middle;">
            <h2 style="margin: 0; font-size: 18px; font-weight: 700; color: #ffffff;">${title}</h2>
            <p style="margin: 4px 0 0; font-size: 12px; opacity: 0.92; color: #ffffff;">${subtitle}</p>
          </td>
        </tr>
      </table>
    </div>
  `;
}

function buildResetEmailContent({ toName, userType, identifierLabel, verificationCode, logoUrl = '' }) {
  const roleLabel = userType === 'dosen' ? 'Dosen' : 'Mahasiswa';
  const safeName = escapeHtml(toName || 'Pengguna');
  const safeId = escapeHtml(identifierLabel || '-');
  const safeCode = escapeHtml(verificationCode);

  const text = [
    `Halo ${toName || 'Pengguna'},`,
    '',
    `Kami menerima permintaan reset password untuk akun ${roleLabel} (${identifierLabel || '-'}) pada sistem SIM-SKRIPSI Program Studi Teknik Informatika UNIKOM.`,
    '',
    `Kode Verifikasi Anda: ${verificationCode}`,
    '',
    'Petunjuk Reset Password:',
    '1. Kembali ke halaman Login SIM-SKRIPSI pada modal "Reset Password".',
    `2. Masukkan kode verifikasi 6 digit di atas (${verificationCode}).`,
    '3. Buat password baru (minimal 6 karakter) dan konfirmasi password baru.',
    '4. Klik "Simpan Password Baru", lalu login menggunakan email dan password baru Anda.',
    '',
    'Jika Anda tidak merasa meminta reset password ini, abaikan email ini.',
    '',
    'Salam,',
    'Admin SIM-SKRIPSI Teknik Informatika UNIKOM',
  ].join('\n');

  const headerHtml = buildEmailHeaderHtml({
    gradient: 'linear-gradient(135deg, #4338ca, #4f46e5)',
    title: 'SIM-SKRIPSI IF UNIKOM',
    subtitle: 'Petunjuk &amp; Kode Verifikasi Reset Password',
    logoUrl,
  });

  const html = `
    <div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 560px; margin: 0 auto; padding: 24px; background-color: #f8fafc; color: #0f172a;">
      <div style="background-color: #ffffff; border: 1px solid #e2e8f0; border-radius: 16px; overflow: hidden;">
        ${headerHtml}
        <div style="padding: 24px; font-size: 14px; line-height: 1.6;">
          <p style="margin-top: 0;">Halo <strong>${safeName}</strong>,</p>
          <p>
            Kami menerima permintaan reset password untuk akun <strong>${roleLabel}</strong>
            (<code>${safeId}</code>).
          </p>
          <div style="margin: 20px 0; padding: 16px; background-color: #eef2ff; border: 1px solid #c7d2fe; border-radius: 12px; text-align: center;">
            <div style="font-size: 11px; text-transform: uppercase; letter-spacing: 0.08em; color: #4338ca; font-weight: 700;">
              Kode Verifikasi Reset Password
            </div>
            <div style="margin-top: 8px; font-size: 28px; font-weight: 800; letter-spacing: 0.25em; color: #1e1b4b; font-family: monospace;">
              ${safeCode}
            </div>
          </div>
          <p style="font-weight: 700; margin-bottom: 8px;">Petunjuk Reset Password:</p>
          <ol style="margin-top: 0; padding-left: 20px; color: #334155;">
            <li>Kembali ke halaman Login SIM-SKRIPSI pada jendela <strong>Reset Password</strong>.</li>
            <li>Masukkan kode verifikasi 6 digit di atas.</li>
            <li>Masukkan password baru (minimal 6 karakter) beserta konfirmasinya.</li>
            <li>Klik <strong>Simpan Password Baru</strong>, lalu login dengan password baru Anda.</li>
          </ol>
          <p style="font-size: 12px; color: #64748b; margin-bottom: 0; border-top: 1px solid #e2e8f0; padding-top: 16px;">
            Jika Anda tidak mengajukan permintaan reset password, silakan abaikan email ini.
          </p>
        </div>
      </div>
    </div>
  `;

  return { text, html };
}

export async function handleMailerRequest(req, res) {
  const reqPath = (req.url || '').split('?')[0];

  if (req.method === 'OPTIONS') {
    sendJson(res, 204, {});
    return;
  }

  if (req.method === 'GET' && reqPath === '/api/health') {
    const cfg = getMailConfig();
    sendJson(res, 200, {
      ok: true,
      configured: Boolean(cfg.pass),
      sender: cfg.user,
    });
    return;
  }

  if (req.method === 'GET' && reqPath === '/api/auth/google-config') {
    const clientId = String(
      process.env.VITE_GOOGLE_CLIENT_ID || process.env.GOOGLE_CLIENT_ID || ''
    ).trim();
    sendJson(res, 200, {
      success: true,
      clientId,
      configured: Boolean(clientId),
    });
    return;
  }

  if (req.method === 'POST' && reqPath === '/api/auth/google-verify') {
    try {
      const body = await readJsonBody(req);
      const credential = String(body.credential || '').trim();
      if (!credential) {
        sendJson(res, 400, {
          success: false,
          error: 'Token kredensial Google tidak ditemukan.',
        });
        return;
      }

      const verifyRes = await fetch(
        `https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(credential)}`
      );
      const tokenInfo = await verifyRes.json().catch(() => ({}));

      if (!verifyRes.ok || !tokenInfo.email) {
        sendJson(res, 401, {
          success: false,
          error: 'Token Google tidak valid atau sudah kedaluwarsa.',
        });
        return;
      }

      const expectedClientId = String(
        process.env.VITE_GOOGLE_CLIENT_ID || process.env.GOOGLE_CLIENT_ID || ''
      ).trim();
      if (expectedClientId && tokenInfo.aud !== expectedClientId) {
        sendJson(res, 401, {
          success: false,
          error: 'Client ID token Google tidak sesuai dengan konfigurasi aplikasi.',
        });
        return;
      }

      const isVerified =
        tokenInfo.email_verified === true || tokenInfo.email_verified === 'true';
      if (!isVerified) {
        sendJson(res, 401, {
          success: false,
          error: 'Email pada akun Google Anda belum terverifikasi.',
        });
        return;
      }

      const email = String(tokenInfo.email).trim().toLowerCase();
      if (!email.endsWith('@email.unikom.ac.id')) {
        sendJson(res, 403, {
          success: false,
          error:
            'Login Google tahap pertama hanya diperbolehkan untuk email dosen UNIKOM (@email.unikom.ac.id).',
        });
        return;
      }

      sendJson(res, 200, {
        success: true,
        email,
        name: String(tokenInfo.name || '').trim(),
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Gagal memverifikasi akun Google.';
      sendJson(res, 500, { success: false, error: message });
    }
    return;
  }

  if (req.method === 'GET' && reqPath === '/api/email-config') {
    const cfg = getMailConfig();
    sendJson(res, 200, {
      success: true,
      config: sanitizeConfigForClient(cfg),
    });
    return;
  }

  if (req.method === 'PUT' && reqPath === '/api/email-config') {
    try {
      const body = await readJsonBody(req);
      const current = getMailConfig();

      const host = String(body.host ?? current.host).trim();
      const port = Number(body.port ?? current.port);
      const secure =
        typeof body.secure === 'boolean' ? body.secure : port === 465;
      const user = String(body.user ?? current.user).trim();
      const fromName = String(body.fromName ?? current.fromName).trim();
      const logoUrl =
        body.logoUrl !== undefined ? String(body.logoUrl).trim() : current.logoUrl;
      const passInput =
        body.pass !== undefined && String(body.pass).trim() !== ''
          ? String(body.pass).replace(/\s+/g, '').trim()
          : current.pass;

      if (!host || !port || !user) {
        sendJson(res, 400, {
          success: false,
          error: 'SMTP Host, Port, dan Email Pengirim wajib diisi.',
        });
        return;
      }

      const nextConfig = {
        host,
        port,
        secure,
        user,
        pass: passInput,
        fromName: fromName || 'Admin SIM-SKRIPSI IF UNIKOM',
        logoUrl,
        updatedAt: new Date().toISOString(),
      };

      writeSavedConfig(nextConfig);
      sendJson(res, 200, {
        success: true,
        config: sanitizeConfigForClient(nextConfig),
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Gagal menyimpan konfigurasi email.';
      sendJson(res, 500, { success: false, error: message });
    }
    return;
  }

  if (req.method === 'POST' && reqPath === '/api/test-email-config') {
    try {
      const body = await readJsonBody(req);
      const cfg = getMailConfig({
        host: body.host,
        port: body.port,
        secure: body.secure,
        user: body.user,
        pass: body.pass,
        fromName: body.fromName,
        logoUrl: body.logoUrl,
      });

      if (!cfg.host || !cfg.port || !cfg.user || !cfg.pass) {
        sendJson(res, 400, {
          success: false,
          error: 'Lengkapi SMTP Host, Port, Email Pengirim, dan Password / App Password sebelum melakukan uji coba.',
        });
        return;
      }

      const transporter = createTransporter(cfg);
      await transporter.verify();

      const testRecipient = String(body.testRecipient || '').trim();
      if (testRecipient) {
        const nowStr = new Date().toLocaleString('id-ID', { timeZone: 'Asia/Jakarta' });
        const testHeaderHtml = buildEmailHeaderHtml({
          gradient: 'linear-gradient(135deg, #059669, #10b981)',
          title: 'Uji Konfigurasi Email Berhasil',
          subtitle: 'SIM-SKRIPSI Program Studi Teknik Informatika UNIKOM',
          logoUrl: cfg.logoUrl,
        });
        const info = await transporter.sendMail({
          from: `"${cfg.fromName}" <${cfg.user}>`,
          to: testRecipient,
          subject: '[SIM-SKRIPSI] Uji Konfigurasi Email SMTP Berhasil',
          text: [
            'Halo,',
            '',
            'Email ini adalah pesan uji coba dari halaman Konfigurasi Email Admin SIM-SKRIPSI IF UNIKOM.',
            `Pengirim: ${cfg.fromName} <${cfg.user}>`,
            `Server SMTP: ${cfg.host}:${cfg.port} (SSL/TLS: ${cfg.secure ? 'Aktif' : 'STARTTLS/Non-SSL'})`,
            `Waktu Pengujian: ${nowStr} WIB`,
            '',
            'Konfigurasi SMTP Anda sudah valid dan siap digunakan untuk pengiriman email reset password secara real-time.',
          ].join('\n'),
          html: `
            <div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 540px; margin: 0 auto; padding: 24px; background-color: #f8fafc; color: #0f172a;">
              <div style="background-color: #ffffff; border: 1px solid #e2e8f0; border-radius: 16px; overflow: hidden;">
                ${testHeaderHtml}
                <div style="padding: 22px 24px; font-size: 13px; line-height: 1.6;">
                  <p style="margin-top: 0;">Konfigurasi SMTP Anda telah terverifikasi dan siap mengirim email secara <strong>real-time</strong>.</p>
                  <table style="width: 100%; border-collapse: collapse; font-size: 12px; background: #f8fafc; border-radius: 8px;">
                    <tr><td style="padding: 8px 12px; color: #64748b;">Pengirim</td><td style="padding: 8px 12px; font-weight: 600;">${escapeHtml(cfg.fromName)} &lt;${escapeHtml(cfg.user)}&gt;</td></tr>
                    <tr><td style="padding: 8px 12px; color: #64748b;">Server SMTP</td><td style="padding: 8px 12px; font-family: monospace;">${escapeHtml(cfg.host)}:${cfg.port}</td></tr>
                    <tr><td style="padding: 8px 12px; color: #64748b;">Keamanan</td><td style="padding: 8px 12px;">${cfg.secure ? 'SSL/TLS (Port 465)' : 'STARTTLS / Plain'}</td></tr>
                    <tr><td style="padding: 8px 12px; color: #64748b;">Waktu Uji</td><td style="padding: 8px 12px;">${escapeHtml(nowStr)} WIB</td></tr>
                  </table>
                </div>
              </div>
            </div>
          `,
        });

        sendJson(res, 200, {
          success: true,
          verified: true,
          emailSent: true,
          messageId: info.messageId,
          from: cfg.user,
          to: testRecipient,
          message: `Koneksi SMTP valid dan email uji coba berhasil dikirim ke ${testRecipient}.`,
        });
        return;
      }

      sendJson(res, 200, {
        success: true,
        verified: true,
        emailSent: false,
        from: cfg.user,
        message: 'Koneksi dan autentikasi server SMTP berhasil diverifikasi.',
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Pengujian SMTP gagal.';
      console.error('[Mailer Test Error]', message);
      sendJson(res, 400, {
        success: false,
        error: `Uji konfigurasi gagal: ${message}`,
      });
    }
    return;
  }

  if (req.method === 'POST' && reqPath === '/api/send-reset-email') {
    try {
      const body = await readJsonBody(req);
      const { toEmail, toName, userType, identifierLabel, verificationCode } = body;

      if (!toEmail || !verificationCode) {
        sendJson(res, 400, {
          success: false,
          error: 'Email tujuan dan kode verifikasi wajib diisi.',
        });
        return;
      }

      const cfg = getMailConfig();
      if (!cfg.pass) {
        sendJson(res, 503, {
          success: false,
          error: `SMTP belum dikonfigurasi. Atur SMTP melalui menu Admin "Konfigurasi Email" atau isi SMTP_PASS pada file .env.`,
        });
        return;
      }

      const transporter = createTransporter(cfg);

      const { text, html } = buildResetEmailContent({
        toName,
        userType,
        identifierLabel,
        verificationCode,
        logoUrl: cfg.logoUrl,
      });

      const info = await transporter.sendMail({
        from: `"${cfg.fromName}" <${cfg.user}>`,
        to: toEmail,
        subject: '[SIM-SKRIPSI] Kode Verifikasi & Petunjuk Reset Password',
        text,
        html,
      });

      sendJson(res, 200, {
        success: true,
        messageId: info.messageId,
        from: cfg.user,
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Gagal mengirim email.';
      console.error('[Mailer Error]', message);
      sendJson(res, 500, {
        success: false,
        error: `Gagal mengirim email via SMTP: ${message}`,
      });
    }
    return;
  }

  sendJson(res, 404, { success: false, error: 'Endpoint tidak ditemukan.' });
}

const isMainModule =
  typeof process !== 'undefined' &&
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href;

if (isMainModule) {
  const server = http.createServer(handleMailerRequest);
  server.listen(PORT, () => {
    const cfg = getMailConfig();
    console.log(`[SIM-SKRIPSI Mailer] Berjalan di http://localhost:${PORT}`);
    console.log(`[SIM-SKRIPSI Mailer] Pengirim: ${cfg.user} (${cfg.host}:${cfg.port})`);
    if (!cfg.pass) {
      console.warn('[SIM-SKRIPSI Mailer] PERINGATAN: Password SMTP belum diatur. Konfigurasi via menu Admin "Konfigurasi Email" atau file .env.');
    }
  });
}
