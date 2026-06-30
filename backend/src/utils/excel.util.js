const excelJS = require('exceljs');

/**
 * Generates an Excel file for given appointments and writes it to the response stream.
 * @param {Object} res - Express response object
 * @param {Array} appointments - Array of appointment documents
 */
exports.generateAppointmentsExcel = async (res, appointments) => {
  const workbook = new excelJS.Workbook();
  const worksheet = workbook.addWorksheet('Appointments');

  worksheet.columns = [
    { header: 'Appointment ID', key: 'id', width: 25 },
    { header: 'Patient Name', key: 'patientName', width: 20 },
    { header: 'Patient Email', key: 'patientEmail', width: 25 },
    { header: 'Appointment Date', key: 'date', width: 15 },
    { header: 'Booking Date', key: 'bookingDate', width: 20 },
    { header: 'Consultation Fee', key: 'fee', width: 15 },
    { header: 'Booking Amount', key: 'bookingAmt', width: 15 },
    { header: 'Remaining Amount', key: 'remainingAmt', width: 15 },
    { header: 'Payment Status', key: 'payStatus', width: 15 },
    { header: 'Appointment Status', key: 'status', width: 15 },
    { header: 'Razorpay Payment ID', key: 'payId', width: 25 }
  ];

  appointments.forEach(apt => {
    // If patient is deleted, fallback to snapshot
    const patientName = apt.patientId ? apt.patientId.fullName : (apt.patientSnapshot?.patientName || 'Deleted User');
    const patientEmail = apt.patientId ? apt.patientId.email : (apt.patientSnapshot?.patientEmail || 'N/A');

    worksheet.addRow({
      id: apt._id.toString(),
      patientName,
      patientEmail,
      date: apt.appointmentDate,
      bookingDate: apt.createdAt.toLocaleDateString(),
      fee: apt.consultationFee,
      bookingAmt: apt.bookingAmount,
      remainingAmt: apt.remainingAmount,
      payStatus: apt.paymentStatus,
      status: apt.status,
      payId: apt.razorpayPaymentId || 'N/A'
    });
  });

  res.setHeader(
    'Content-Type',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
  );
  res.setHeader(
    'Content-Disposition',
    'attachment; filename=' + 'Appointments_Export.xlsx'
  );

  await workbook.xlsx.write(res);
  res.end();
};
