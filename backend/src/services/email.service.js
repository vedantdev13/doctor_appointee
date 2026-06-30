const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST || 'smtp.gmail.com',
  port: process.env.EMAIL_PORT || 587,
  secure: process.env.EMAIL_PORT == 465, // true for 465, false for other ports
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

const sendEmail = async (options) => {
  try {
    const mailOptions = {
      from: process.env.EMAIL_FROM || `Doctor Appointee <${process.env.EMAIL_USER}>`,
      to: options.email,
      subject: options.subject,
      html: options.html,
    };

    const info = await transporter.sendMail(mailOptions);
    console.log(`[Email Service] Email successfully sent to ${options.email} (Message ID: ${info.messageId})`);
    return info;
  } catch (error) {
    console.error(`[Email Service] Error sending email to ${options.email}:`, error);
    // Do NOT throw error to avoid breaking the calling flow (appointment booking)
  }
};

exports.sendAppointmentConfirmation = async (patient, doctor, doctorUser, appointment) => {
  const subject = 'Appointment Confirmation - Doctor Appointee';
  
  // Format Date and Time
  const dateStr = new Date(appointment.appointmentDate).toLocaleDateString('en-US', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
  });
  
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #2b6cb0;">Appointment Confirmation</h2>
      <p>Dear ${patient.fullName},</p>
      <p>Your appointment has been successfully booked. Please find the details below:</p>
      
      <div style="background-color: #f7fafc; padding: 15px; border-radius: 8px; margin: 20px 0;">
        <h3 style="margin-top: 0; color: #2d3748;">Appointment Details</h3>
        <ul style="list-style-type: none; padding-left: 0; line-height: 1.6;">
          <li><strong>Doctor:</strong> Dr. ${doctorUser.fullName} (${doctor.specialization})</li>
          <li><strong>Date:</strong> ${dateStr}</li>
          <li><strong>Time:</strong> ${appointment.timeSlot}</li>
          <li><strong>Clinic:</strong> ${doctor.clinicName}, ${doctor.clinicAddress}, ${doctor.city}</li>
          <li><strong>Booking ID:</strong> ${appointment._id}</li>
        </ul>
      </div>
      
      <p>Please aim to arrive 10 minutes before your scheduled time.</p>
      <p>If you need to reschedule or cancel, please do so from your dashboard.</p>
      <br>
      <p>Best regards,<br><strong>Doctor Appointee Team</strong></p>
    </div>
  `;

  return sendEmail({
    email: patient.email,
    subject,
    html
  });
};

exports.sendAppointmentNotificationToDoctor = async (patient, doctorUser, appointment) => {
  const subject = 'New Appointment Booking - Doctor Appointee';
  
  const dateStr = new Date(appointment.appointmentDate).toLocaleDateString('en-US', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
  });

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #2b6cb0;">New Appointment Booking</h2>
      <p>Dear Dr. ${doctorUser.fullName},</p>
      <p>A new appointment has been scheduled with you. Please find the details below:</p>
      
      <div style="background-color: #f7fafc; padding: 15px; border-radius: 8px; margin: 20px 0;">
        <h3 style="margin-top: 0; color: #2d3748;">Patient Details</h3>
        <ul style="list-style-type: none; padding-left: 0; line-height: 1.6;">
          <li><strong>Name:</strong> ${patient.fullName}</li>
          <li><strong>Email:</strong> ${patient.email}</li>
          <li><strong>Phone:</strong> ${patient.phoneNumber || 'N/A'}</li>
        </ul>
        
        <h3 style="margin-top: 15px; color: #2d3748;">Appointment Details</h3>
        <ul style="list-style-type: none; padding-left: 0; line-height: 1.6;">
          <li><strong>Date:</strong> ${dateStr}</li>
          <li><strong>Time:</strong> ${appointment.timeSlot}</li>
          <li><strong>Booking ID:</strong> ${appointment._id}</li>
        </ul>
      </div>
      
      <p>You can view full details in your doctor dashboard.</p>
      <br>
      <p>Best regards,<br><strong>Doctor Appointee Team</strong></p>
    </div>
  `;

  return sendEmail({
    email: doctorUser.email,
    subject,
    html
  });
};
