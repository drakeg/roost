export function passwordResetContent(name, resetUrl) {
  return {
    subject: `Reset your ${name} password`,
    text: `A password reset was requested for your ${name} account.\n\nUse this link within 30 minutes:\n${resetUrl}\n\nIf you did not request this, you can ignore this email.`,
  };
}

export function verificationContent(name, verificationUrl) {
  return {
    subject: `Verify your ${name} email`,
    text: `Verify your ${name} email address using this link within 24 hours:\n\n${verificationUrl}\n\nIf you did not create or update this account, you can ignore this email.`,
  };
}

export function reservationContent(name, subject, message, reservationUrl) {
  return {
    subject: `${name}: ${subject}`,
    text: `${message}\n\nView the reservation:\n${reservationUrl}\n\nThis is a transactional notification from ${name}.`,
  };
}
