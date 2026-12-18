import { format, isValid, parseISO } from "date-fns";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import type { Booking } from "@/types";

function toAscii(value: string): string {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^\x20-\x7E]/g, " ");
}

function formatCurrency(value: number): string {
  return `$${new Intl.NumberFormat("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value)}`;
}

function formatInvoiceDate(value: string): string {
  const date = parseISO(value);
  return isValid(date) ? format(date, "MMMM d, yyyy") : toAscii(value);
}

export function generateInvoicePdf(booking: Booking): void {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 14;
  const bookingId = toAscii(booking._id);
  const invoiceNumber = `INV-${bookingId.slice(-8).toUpperCase()}`;
  const issueDate = format(new Date(), "MMMM d, yyyy");
  const studioTitle = toAscii(booking.studioTitle || "Studio");

  doc.setFillColor(232, 166, 65);
  doc.rect(0, 0, pageWidth, 8, "F");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(22);
  doc.setTextColor(36, 34, 30);
  doc.text("StudioSpace", margin, 23);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(105, 99, 89);
  doc.text("Studio booking invoice", margin, 30);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor(36, 34, 30);
  doc.text(invoiceNumber, pageWidth - margin, 21, { align: "right" });
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(105, 99, 89);
  doc.text(`Issue date: ${issueDate}`, pageWidth - margin, 28, {
    align: "right",
  });

  doc.setFillColor(223, 242, 226);
  doc.roundedRect(margin, 37, 31, 8, 2, 2, "F");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(8);
  doc.setTextColor(40, 112, 57);
  doc.text(toAscii(booking.status).toUpperCase(), margin + 15.5, 42.3, {
    align: "center",
  });

  doc.setFontSize(10);
  doc.setTextColor(105, 99, 89);
  doc.text("Billed to", margin, 57);
  doc.text("Studio", 108, 57);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor(36, 34, 30);
  doc.text(toAscii(booking.userName || "Guest"), margin, 64);
  doc.text(studioTitle, 108, 64, { maxWidth: pageWidth - 122 });
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(105, 99, 89);
  doc.text(toAscii(booking.userEmail || ""), margin, 70);
  doc.text(toAscii(booking.studioOwnerEmail || ""), 108, 70, {
    maxWidth: pageWidth - 122,
  });

  autoTable(doc, {
    startY: 82,
    margin: { left: margin, right: margin },
    head: [[
      "Date",
      "Time slot",
      "Hours",
      "Hourly rate",
      "Rental total",
      "Security deposit (refundable)",
    ]],
    body: [[
      formatInvoiceDate(booking.date),
      `${toAscii(booking.startTime)}-${toAscii(booking.endTime)}`,
      toAscii(String(booking.hours)),
      formatCurrency(booking.hourlyRate),
      formatCurrency(booking.rentalTotal),
      formatCurrency(booking.securityDeposit),
    ]],
    theme: "grid",
    styles: {
      font: "helvetica",
      fontSize: 7,
      cellPadding: 2.5,
      textColor: [48, 45, 40],
      lineColor: [222, 216, 205],
      lineWidth: 0.2,
      overflow: "linebreak",
    },
    headStyles: {
      fillColor: [248, 239, 222],
      textColor: [65, 53, 35],
      fontStyle: "bold",
    },
    alternateRowStyles: { fillColor: [250, 249, 246] },
  });

  const totalY = 125;
  doc.setDrawColor(222, 216, 205);
  doc.line(margin, totalY - 5, pageWidth - margin, totalY - 5);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.setTextColor(36, 34, 30);
  doc.text("Grand total", pageWidth - 76, totalY + 2);
  doc.text(formatCurrency(booking.totalPrice), pageWidth - margin, totalY + 2, {
    align: "right",
  });

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(105, 99, 89);
  doc.text(
    "The security deposit is refundable per the StudioSpace platform terms.",
    margin,
    totalY + 17,
    { maxWidth: pageWidth - margin * 2 },
  );

  doc.setDrawColor(222, 216, 205);
  doc.line(margin, pageHeight - 22, pageWidth - margin, pageHeight - 22);
  doc.setFontSize(9);
  doc.text("Thank you for booking with StudioSpace.", margin, pageHeight - 14);
  doc.text("StudioSpace", pageWidth - margin, pageHeight - 14, {
    align: "right",
  });

  doc.save(`StudioSpace-Invoice-${bookingId.slice(-6)}.pdf`);
}
