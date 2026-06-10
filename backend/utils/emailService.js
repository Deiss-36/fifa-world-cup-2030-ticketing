const nodemailer = require('nodemailer');
const PDFDocument = require('pdfkit');

let transporter = null;

function getSmtpConfig() {
  return {
    host: process.env.SMTP_HOST || process.env.MAIL_HOST || 'smtp.gmail.com',
    port: parseInt(process.env.SMTP_PORT || process.env.MAIL_PORT || '587', 10),
    secure: process.env.SMTP_SECURE === 'true' || process.env.MAIL_SCHEME === 'smtps',
    user: process.env.SMTP_USER || process.env.MAIL_USERNAME,
    pass: process.env.SMTP_PASS || process.env.MAIL_PASSWORD,
    fromAddress: (process.env.SMTP_FROM || process.env.MAIL_FROM_ADDRESS || '').replace(/"/g, ''),
    fromName: process.env.SMTP_FROM_NAME || process.env.MAIL_FROM_NAME || 'FIFA World Cup 2030 Ticketing Platform'
  };
}

async function getTransporter() {
  if (transporter) return transporter;

  const smtp = getSmtpConfig();

  if (smtp.user && smtp.pass) {
    transporter = nodemailer.createTransport({
      host: smtp.host,
      port: smtp.port,
      secure: smtp.secure,
      auth: {
        user: smtp.user,
        pass: smtp.pass
      }
    });
    return transporter;
  }

  try {
    console.log('Creating Ethereal test account for email sending...');
    const testAccount = await nodemailer.createTestAccount();
    transporter = nodemailer.createTransport({
      host: testAccount.smtp.host,
      port: testAccount.smtp.port,
      secure: testAccount.smtp.secure,
      auth: {
        user: testAccount.user,
        pass: testAccount.pass
      }
    });
    return transporter;
  } catch (error) {
    console.error('Failed to create Ethereal test email account:', error.message);
    return {
      sendMail: async (mailOptions) => {
        console.log('--- Mock Email Sent ---');
        console.log('To:', mailOptions.to);
        console.log('Subject:', mailOptions.subject);
        return { messageId: 'mock-id-' + Date.now() };
      }
    };
  }
}

function formatMatchDate(date) {
  return new Date(date).toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
}

function formatMatchTime(time) {
  if (!time) return '';
  return time.toString().substring(0, 5);
}

function generateTicketsPDF(userDetails, matchDetails, tickets) {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({ margin: 50, size: 'A4' });
      const buffers = [];
      doc.on('data', buffers.push.bind(buffers));
      doc.on('end', () => resolve(Buffer.concat(buffers)));

      tickets.forEach((ticket, i) => {
        if (i > 0) doc.addPage();

        doc.rect(0, 0, doc.page.width, 120).fill('#081C2E');
        doc.fillColor('#F5B700').fontSize(24).font('Helvetica-Bold').text('FIFA WORLD CUP 2030™', 0, 45, { align: 'center' });
        doc.fillColor('#14C8B0').fontSize(14).font('Helvetica').text('OFFICIAL DIGITAL TICKET', 0, 75, { align: 'center' });

        doc.moveDown(3);
        doc.fillColor('#000000').fontSize(20).font('Helvetica-Bold').text(`${matchDetails.team_a} vs ${matchDetails.team_b}`, { align: 'center' });
        doc.moveDown(0.5);
        doc.fontSize(14).font('Helvetica').text(`${formatMatchDate(matchDetails.match_date)} | ${formatMatchTime(matchDetails.match_time)}`, { align: 'center' });
        doc.moveDown(0.5);
        doc.fontSize(12).fillColor('#666666').text(`${matchDetails.stadium_name} - ${matchDetails.city}, ${matchDetails.country}`, { align: 'center' });

        doc.moveDown(2);
        doc.rect(50, 250, doc.page.width - 100, 150).stroke('#14C8B0');

        doc.fillColor('#081C2E').fontSize(12).font('Helvetica-Bold').text('ATTENDEE:', 70, 270);
        doc.font('Helvetica').text(`${userDetails.first_name} ${userDetails.last_name}`, 70, 285);

        doc.font('Helvetica-Bold').text('BOOKING REF:', 70, 315);
        doc.font('Helvetica').text(matchDetails.booking_reference || 'N/A', 70, 330);

        doc.font('Helvetica-Bold').text('TICKET ID:', 70, 360);
        doc.font('Helvetica').text(ticket.ticket_id, 70, 375);

        doc.font('Helvetica-Bold').text('SEATING:', 300, 270);
        doc.font('Helvetica').text(ticket.seat || `${ticket.block_name} Row ${ticket.row_number} Seat ${ticket.seat_number}`, 300, 285);

        try {
          const imgData = ticket.qr_code.split(';base64,').pop();
          const imgBuffer = Buffer.from(imgData, 'base64');
          doc.image(imgBuffer, doc.page.width / 2 - 75, 430, { width: 150, height: 150 });
        } catch (e) {
          console.error('Error embedding QR code in PDF', e);
        }

        doc.fontSize(10).fillColor('#999999').text('SCAN AT ENTRANCE. DUPLICATE SCANS WILL BE REJECTED.', 0, 590, { align: 'center' });
        doc.rect(0, doc.page.height - 50, doc.page.width, 50).fill('#081C2E');
        doc.fillColor('#FFFFFF').fontSize(10).text('© 2030 FIFA. All rights reserved.', 0, doc.page.height - 30, { align: 'center' });
      });

      doc.end();
    } catch (e) {
      reject(e);
    }
  });
}

function buildSeatDetailsText(tickets) {
  return tickets.map((ticket) => {
    const section = ticket.block_name || ticket.section || 'N/A';
    const row = ticket.row_number || ticket.row || 'N/A';
    const seat = ticket.seat_number || ticket.seat || 'N/A';
    return `Section: ${section}\nRow: ${row}\nSeat: ${seat}\nTicket ID: ${ticket.ticket_id}`;
  }).join('\n\n');
}

async function sendPaymentConfirmationEmail(toEmail, userDetails, matchDetails, tickets) {
  try {
    const client = await getTransporter();
    const smtp = getSmtpConfig();
    const customerName = `${userDetails.first_name} ${userDetails.last_name}`.trim();
    const amount = parseFloat(matchDetails.total_amount || 0).toFixed(2);
    const primaryTicket = tickets[0] || {};

    const textContent = `Hello ${customerName},

Your payment has been successfully completed.

Booking Reference: ${matchDetails.booking_reference}
Ticket ID: ${tickets.map((t) => t.ticket_id).join(', ')}
Match: ${matchDetails.team_a} vs ${matchDetails.team_b}
Date: ${formatMatchDate(matchDetails.match_date)}
Time: ${formatMatchTime(matchDetails.match_time)}
Stadium: ${matchDetails.stadium_name}
${buildSeatDetailsText(tickets)}
Amount Paid: $${amount}

Your ticket is attached as a PDF document.

Thank you for your purchase and enjoy the FIFA World Cup 2030 experience.

Best regards,
FIFA World Cup 2030 Ticketing Platform`;

    const seatRowsHtml = tickets.map((ticket) => `
      <tr>
        <td style="padding: 8px 12px; border-bottom: 1px solid #e2e8f0;">${ticket.block_name || 'N/A'}</td>
        <td style="padding: 8px 12px; border-bottom: 1px solid #e2e8f0;">${ticket.row_number || 'N/A'}</td>
        <td style="padding: 8px 12px; border-bottom: 1px solid #e2e8f0;">${ticket.seat_number || 'N/A'}</td>
        <td style="padding: 8px 12px; border-bottom: 1px solid #e2e8f0; font-family: monospace; font-size: 12px;">${ticket.ticket_id}</td>
      </tr>
    `).join('');

    const htmlContent = `
      <!DOCTYPE html>
      <html>
      <head><meta charset="utf-8"></head>
      <body style="font-family: Arial, sans-serif; color: #334155; line-height: 1.6; max-width: 600px; margin: 0 auto; padding: 24px;">
        <p>Hello <strong>${customerName}</strong>,</p>
        <p>Your payment has been successfully completed.</p>
        <table style="width: 100%; border-collapse: collapse; margin: 20px 0; background: #f8fafc; border-radius: 8px;">
          <tr><td style="padding: 10px 12px; font-weight: bold; width: 160px;">Booking Reference:</td><td style="padding: 10px 12px;">${matchDetails.booking_reference}</td></tr>
          <tr><td style="padding: 10px 12px; font-weight: bold;">Ticket ID:</td><td style="padding: 10px 12px; font-family: monospace;">${tickets.map((t) => t.ticket_id).join('<br>')}</td></tr>
          <tr><td style="padding: 10px 12px; font-weight: bold;">Match:</td><td style="padding: 10px 12px;">${matchDetails.team_a} vs ${matchDetails.team_b}</td></tr>
          <tr><td style="padding: 10px 12px; font-weight: bold;">Date:</td><td style="padding: 10px 12px;">${formatMatchDate(matchDetails.match_date)}</td></tr>
          <tr><td style="padding: 10px 12px; font-weight: bold;">Time:</td><td style="padding: 10px 12px;">${formatMatchTime(matchDetails.match_time)}</td></tr>
          <tr><td style="padding: 10px 12px; font-weight: bold;">Stadium:</td><td style="padding: 10px 12px;">${matchDetails.stadium_name}</td></tr>
          <tr><td style="padding: 10px 12px; font-weight: bold;">Amount Paid:</td><td style="padding: 10px 12px;">$${amount}</td></tr>
        </table>
        <table style="width: 100%; border-collapse: collapse; margin: 16px 0;">
          <thead>
            <tr style="background: #081C2E; color: #fff;">
              <th style="padding: 10px 12px; text-align: left;">Section</th>
              <th style="padding: 10px 12px; text-align: left;">Row</th>
              <th style="padding: 10px 12px; text-align: left;">Seat</th>
              <th style="padding: 10px 12px; text-align: left;">Ticket ID</th>
            </tr>
          </thead>
          <tbody>${seatRowsHtml}</tbody>
        </table>
        <p>Your ticket is attached as a PDF document.</p>
        <p>Thank you for your purchase and enjoy the FIFA World Cup 2030 experience.</p>
        <p>Best regards,<br><strong>FIFA World Cup 2030 Ticketing Platform</strong></p>
      </body>
      </html>
    `;

    const attachments = [];
    try {
      const pdfBuffer = await generateTicketsPDF(userDetails, matchDetails, tickets);
      attachments.push({
        filename: `FIFA_2030_Ticket_${matchDetails.booking_reference || primaryTicket.ticket_id}.pdf`,
        content: pdfBuffer,
        contentType: 'application/pdf'
      });
    } catch (pdfError) {
      console.error('Failed to generate PDF attachment:', pdfError);
    }

    const fromAddress = smtp.fromAddress || smtp.user || 'no-reply@fifa2030.com';
    const fromName = smtp.fromName.replace('${APP_NAME}', 'FIFA World Cup 2030');

    const mailOptions = {
      from: `"${fromName}" <${fromAddress}>`,
      to: toEmail,
      subject: 'Payment Confirmed – FIFA World Cup 2030 Ticket',
      text: textContent,
      html: htmlContent,
      attachments
    };

    const info = await client.sendMail(mailOptions);
    console.log('Payment confirmation email sent. Message ID:', info.messageId);

    const previewUrl = nodemailer.getTestMessageUrl(info);
    if (previewUrl) {
      console.log(`Ethereal Test Email Preview URL: ${previewUrl}`);
    }

    return { success: true, messageId: info.messageId, previewUrl };
  } catch (error) {
    console.error('Error sending payment confirmation email:', error);
    return { success: false, error: error.message };
  }
}

async function sendTicketEmail(toEmail, userDetails, matchDetails, bookingDetails, tickets) {
  return sendPaymentConfirmationEmail(toEmail, userDetails, { ...matchDetails, ...bookingDetails }, tickets);
}

module.exports = {
  sendTicketEmail,
  sendPaymentConfirmationEmail,
  generateTicketsPDF
};
