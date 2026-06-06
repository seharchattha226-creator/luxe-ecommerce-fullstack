import nodemailer from 'nodemailer'

const isSmtpConfigured = () =>
  Boolean(
    process.env.SMTP_HOST &&
      process.env.SMTP_USER &&
      process.env.SMTP_PASS
  )

const isProduction = () => process.env.NODE_ENV === 'production'

let transporter = null

const getTransporter = () => {
  if (!isSmtpConfigured()) return null
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT) || 587,
      secure: process.env.SMTP_SECURE === 'true',
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    })
  }
  return transporter
}

const logDevOtp = (to, otp) => {
  console.log('\n--- DEV OTP (check backend terminal) ---')
  console.log(`To: ${to}`)
  console.log(`Code: ${otp}`)
  console.log('----------------------------------------\n')
}

/**
 * Send 6-digit OTP for email verification.
 * In development, always falls back to console if SMTP is missing or fails.
 */
export const sendVerificationOtp = async ({ to, name, otp }) => {
  const from =
    process.env.SMTP_FROM || process.env.SMTP_USER || 'noreply@luxe.com'
  const subject = 'LUXE — Verify your email'
  const text = `Hello ${name},\n\nYour verification code is: ${otp}\n\nThis code expires in 5 minutes. If you did not sign up for LUXE, ignore this email.\n\n— LUXE Team`
  const html = `
    <div style="font-family: system-ui, sans-serif; max-width: 480px; margin: 0 auto;">
      <h2 style="margin-bottom: 8px;">Verify your email</h2>
      <p>Hello ${name},</p>
      <p>Use this code to complete your LUXE account registration:</p>
      <p style="font-size: 28px; font-weight: bold; letter-spacing: 6px; margin: 24px 0;">${otp}</p>
      <p style="color: #666; font-size: 14px;">Expires in 5 minutes. Do not share this code.</p>
    </div>
  `

  const transport = getTransporter()

  if (!transport) {
    if (isProduction()) {
      throw new Error(
        'Email is not configured. Set SMTP_HOST, SMTP_USER, and SMTP_PASS in backend/.env'
      )
    }
    logDevOtp(to, otp)
    return { devMode: true }
  }

  try {
    await transport.sendMail({ from, to, subject, text, html })
    return { devMode: false }
  } catch (err) {
    if (!isProduction()) {
      console.warn(`SMTP send failed (${err.message}). Using console OTP instead.`)
      logDevOtp(to, otp)
      return { devMode: true }
    }
    throw new Error(
      'Could not send verification email. Check SMTP settings in backend/.env'
    )
  }
}

/**
 * Send order confirmation email with professional HTML template.
 */
export const sendOrderConfirmationEmail = async ({ to, name, order }) => {
  const from =
    process.env.SMTP_FROM || process.env.SMTP_USER || 'noreply@luxe.com'
  const subject = 'Order Confirmed – Thank You for Your Purchase!'

  const dateStr = new Date(order.createdAt).toLocaleString('en-US', {
    dateStyle: 'medium',
    timeStyle: 'short',
  })

  const orderItemsHtml = order.orderItems
    .map(
      (item) => `
    <tr>
      <td style="padding: 12px 0; border-bottom: 1px solid #eee;">
        <div style="font-weight: 600; color: #111;">${item.name}</div>
        <div style="font-size: 13px; color: #666;">Qty: ${item.quantity} × $${item.price}</div>
      </td>
      <td style="padding: 12px 0; border-bottom: 1px solid #eee; text-align: right; vertical-align: top; font-weight: 600;">
        $${(item.price * item.quantity).toFixed(2)}
      </td>
    </tr>
  `
    )
    .join('')

  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <style>
        body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; line-height: 1.6; color: #333; margin: 0; padding: 0; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { text-align: center; padding: 40px 0; }
        .header h1 { margin: 0; font-size: 28px; letter-spacing: 2px; }
        .card { background: #fff; border: 1px solid #e5e5e5; border-radius: 12px; padding: 32px; }
        .order-info { margin-bottom: 32px; border-bottom: 1px solid #eee; padding-bottom: 24px; }
        .order-info h2 { font-size: 18px; margin-bottom: 8px; }
        .table { width: 100%; border-collapse: collapse; }
        .totals { margin-top: 24px; }
        .totals-row { display: flex; justify-content: space-between; margin-bottom: 8px; }
        .totals-row.grand-total { margin-top: 16px; padding-top: 16px; border-top: 2px solid #111; font-weight: bold; font-size: 20px; }
        .footer { text-align: center; margin-top: 40px; color: #666; font-size: 14px; }
        @media only screen and (max-width: 480px) {
          .card { padding: 20px; }
        }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>LUXE</h1>
        </div>
        <div class="card">
          <div class="order-info">
            <h2>Thank you for your order, ${name}!</h2>
            <p style="color: #666; margin: 0;">Order Number: <strong>${
              order.orderNumber
            }</strong></p>
            <p style="color: #666; margin: 4px 0 0 0;">Date: ${dateStr}</p>
          </div>

          <table class="table">
            ${orderItemsHtml}
          </table>

          <div class="totals">
            <div class="totals-row">
              <span style="color: #666;">Subtotal</span>
              <span>$${order.itemsPrice.toFixed(2)}</span>
            </div>
            <div class="totals-row">
              <span style="color: #666;">Shipping</span>
              <span>${
                order.shippingPrice === 0
                  ? 'FREE'
                  : `$${order.shippingPrice.toFixed(2)}`
              }</span>
            </div>
            <div class="totals-row">
              <span style="color: #666;">Tax (8%)</span>
              <span>$${order.taxPrice.toFixed(2)}</span>
            </div>
            <div class="totals-row grand-total">
              <span>Total</span>
              <span>$${order.totalPrice.toFixed(2)}</span>
            </div>
          </div>

          <div style="margin-top: 32px; padding-top: 24px; border-top: 1px solid #eee;">
            <h3 style="font-size: 16px; margin-bottom: 12px;">Shipping Address</h3>
            <p style="margin: 0; color: #666; font-size: 14px;">
              ${order.shippingAddress.firstName} ${
    order.shippingAddress.lastName
  }<br>
              ${order.shippingAddress.address}<br>
              ${order.shippingAddress.city}, ${order.shippingAddress.zip}
            </p>
          </div>

          <div style="margin-top: 24px; padding-top: 24px; border-top: 1px solid #eee;">
            <h3 style="font-size: 16px; margin-bottom: 12px;">Payment Method</h3>
            <p style="margin: 0; color: #666; font-size: 14px;">
              Card ending in ${order.paymentResult.last4}<br>
              Status: <span style="color: #10b981; font-weight: 600;">Paid</span>
            </p>
          </div>
        </div>

        <div class="footer">
          <p>If you have any questions, reply to this email or visit our help center.</p>
          <p>&copy; ${new Date().getFullYear()} LUXE. All rights reserved.</p>
        </div>
      </div>
    </body>
    </html>
  `

  const transport = getTransporter()

  if (!transport) {
    if (isProduction()) {
      console.error(`Email send failed: SMTP not configured for order ${order.orderNumber}`)
      return { devMode: true }
    }
    console.log(`\n--- ORDER CONFIRMATION (DEV) ---`)
    console.log(`To: ${to}`)
    console.log(`Order: ${order.orderNumber}`)
    console.log(`Total: $${order.totalPrice}`)
    console.log(`-------------------------------\n`)
    return { devMode: true }
  }

  try {
    await transport.sendMail({
      from,
      to,
      subject,
      text: `Thank you for your order! Order Number: ${order.orderNumber}. Total: $${order.totalPrice}.`,
      html,
    })
    return { devMode: false }
  } catch (err) {
    console.error(`Order confirmation email failed for ${order.orderNumber}:`, err.message)
    return { devMode: true, error: err.message }
  }
}
