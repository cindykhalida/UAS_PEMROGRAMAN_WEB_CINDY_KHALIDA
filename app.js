/* CuciKita Laundry Management */
"use strict";

const STORAGE_KEY = "cucikita_orders_v1";

const SERVICE_PRICES = {
  "Reguler": 7000,
  "Express": 12000,
  "Setrika": 5000,
  "Komplit": 9000
};

const rupiah = (number) => new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0
}).format(Number(number) || 0);

function getOrders() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(saved) ? saved : [];
  } catch (error) {
    console.error("Data pesanan tidak dapat dibaca:", error);
    return [];
  }
}

function saveOrders(orders) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(orders));
}

function generateOrderId() {
  const date = new Date();
  const dateCode = `${date.getFullYear()}${String(date.getMonth()+1).padStart(2,"0")}${String(date.getDate()).padStart(2,"0")}`;
  const randomCode = Math.floor(1000 + Math.random() * 9000);
  return `CK-${dateCode}-${randomCode}`;
}

function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, (char) => ({
    "&":"&amp;",
    "<":"&lt;",
    ">":"&gt;",
    '"':"&quot;",
    "'":"&#039;"
  }[char]));
}

function formatDate(value) {
  if (!value) return "-";
  const date = new Date(`${value}T00:00:00`);
  return date.toLocaleDateString("id-ID", {
    day:"2-digit",
    month:"short",
    year:"numeric"
  });
}

function findOrder(id) {
  return getOrders().find(order => order.id === id);
}

// MEMBUAT TAMPILAN STRUK
function buildReceiptHTML(order) {
  const createdDate = new Date(order.createdAt).toLocaleString("id-ID", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  });

  return `
    <!DOCTYPE html>
    <html lang="id">
    <head>
      <meta charset="UTF-8">
      <title>Struk ${escapeHTML(order.id)}</title>

      <style>
        * {
          box-sizing: border-box;
        }

        body {
          width: 320px;
          margin: 20px auto;
          padding: 18px;
          color: #222;
          font-family: Arial, sans-serif;
          font-size: 12px;
        }

        h1 {
          margin: 0;
          text-align: center;
          font-size: 23px;
          letter-spacing: 1px;
        }

        .subtitle, .thanks {
          text-align: center;
          color: #666;
        }

        .subtitle {
          margin: 4px 0 15px;
          font-size: 10px;
          letter-spacing: 1px;
        }

        .line {
          border-top: 1px dashed #999;
          margin: 12px 0;
        }

        .row {
          display: flex;
          justify-content: space-between;
          gap: 12px;
          margin: 7px 0;
        }

        .row span:first-child {
          color: #666;
        }

        .total {
          font-size: 15px;
          font-weight: bold;
        }

        .thanks {
          margin-top: 18px;
          font-size: 11px;
        }

        @media print {
          body {
            margin: 0 auto;
          }
        }
      </style>
    </head>

    <body>
      <h1>CUCIKITA</h1>
      <p class="subtitle">LAUNDRY MANAGEMENT</p>

      <div class="line"></div>

      <div class="row">
        <span>ID Pesanan</span>
        <strong>${escapeHTML(order.id)}</strong>
      </div>

      <div class="row">
        <span>Tanggal Pesan</span>
        <strong>${escapeHTML(createdDate)}</strong>
      </div>

      <div class="row">
        <span>Nama Pelanggan</span>
        <strong>${escapeHTML(order.customer)}</strong>
      </div>

      <div class="row">
        <span>Nomor WhatsApp</span>
        <strong>${escapeHTML(order.phone)}</strong>
      </div>

      <div class="line"></div>

      <div class="row">
        <span>Jenis Layanan</span>
        <strong>${escapeHTML(order.service)}</strong>
      </div>

      <div class="row">
        <span>Berat Cucian</span>
        <strong>${Number(order.weight)} kg</strong>
      </div>

      <div class="row">
        <span>Harga per Kg</span>
        <strong>${rupiah(order.pricePerKg)}</strong>
      </div>

      <div class="row">
        <span>Tanggal Selesai</span>
        <strong>${formatDate(order.pickupDate)}</strong>
      </div>

      <div class="row">
        <span>Pembayaran</span>
        <strong>${escapeHTML(order.payment)}</strong>
      </div>

      <div class="row">
        <span>Status</span>
        <strong>${escapeHTML(order.status)}</strong>
      </div>

      <div class="line"></div>

      <div class="row total">
        <span>Total Pembayaran</span>
        <strong>${rupiah(order.total)}</strong>
      </div>

      ${order.notes ? `
        <div class="line"></div>
        <p><strong>Catatan:</strong> ${escapeHTML(order.notes)}</p>
      ` : ""}

      <p class="thanks">
        Terima kasih telah menggunakan jasa CuciKita
      </p>
    </body>
    </html>
  `;
}

// CETAK STRUK
function printReceipt(id) {
  const order = findOrder(id);
  if (!order) return;

  const printWindow = window.open(
    "",
    "_blank",
    "width=420,height=700"
  );

  if (!printWindow) {
    alert("Izinkan pop-up browser untuk mencetak struk.");
    return;
  }

  printWindow.document.open();
  printWindow.document.write(buildReceiptHTML(order));
  printWindow.document.close();

  printWindow.onload = () => {
    printWindow.focus();
    printWindow.print();
  };
}

// MEMUAT LIBRARY PDF
function loadJsPDF() {
  if (window.jspdf && window.jspdf.jsPDF) {
    return Promise.resolve(window.jspdf.jsPDF);
  }

  return new Promise((resolve, reject) => {
    const script = document.createElement("script");

    script.src = "https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js";

    script.onload = () => {
      if (window.jspdf && window.jspdf.jsPDF) {
        resolve(window.jspdf.jsPDF);
      } else {
        reject(new Error("Library PDF tidak dapat digunakan."));
      }
    };

    script.onerror = () => {
      reject(new Error("Library PDF gagal dimuat."));
    };

    document.head.appendChild(script);
  });
}

// DOWNLOAD STRUK PDF
async function downloadReceiptPDF(id) {
  const order = findOrder(id);
  if (!order) return;

  try {
    const jsPDF = await loadJsPDF();

    const pdf = new jsPDF({
      unit: "mm",
      format: [80, 190]
    });

    const left = 7;
    const width = 66;
    let y = 12;

    function centerText(text, size = 10, bold = false) {
      pdf.setFont("helvetica", bold ? "bold" : "normal");
      pdf.setFontSize(size);
      pdf.text(String(text), 40, y, {
        align: "center"
      });
      y += size * 0.55;
    }

    function line() {
      pdf.setDrawColor(170);
      pdf.setLineDashPattern([1, 1], 0);
      pdf.line(left, y, 73, y);
      pdf.setLineDashPattern([], 0);
      y += 6;
    }

    function row(label, value, bold = false) {
      pdf.setFont("helvetica", bold ? "bold" : "normal");
      pdf.setFontSize(bold ? 10 : 8.5);

      const valueLines = pdf.splitTextToSize(
        String(value),
        35
      );

      pdf.text(String(label), left, y);
      pdf.text(valueLines, 73, y, {
        align: "right"
      });

      y += Math.max(5, valueLines.length * 4);
    }

    centerText("CUCIKITA", 16, true);
    centerText("LAUNDRY MANAGEMENT", 7);

    y += 3;
    line();

    row("ID Pesanan", order.id);
    row(
      "Tanggal Pesan",
      new Date(order.createdAt).toLocaleDateString("id-ID")
    );
    row("Pelanggan", order.customer);
    row("No. WhatsApp", order.phone);

    line();

    row("Layanan", order.service);
    row("Berat Cucian", `${Number(order.weight)} kg`);
    row("Harga per Kg", rupiah(order.pricePerKg));
    row("Tanggal Selesai", formatDate(order.pickupDate));
    row("Pembayaran", order.payment);
    row("Status", order.status);

    line();

    row("TOTAL", rupiah(order.total), true);

    if (order.notes) {
      y += 2;

      const notes = pdf.splitTextToSize(
        `Catatan: ${order.notes}`,
        width
      );

      pdf.setFont("helvetica", "normal");
      pdf.setFontSize(8);
      pdf.text(notes, left, y);

      y += notes.length * 4;
    }

    y += 7;

    centerText("Terima kasih telah menggunakan", 7);
    centerText("jasa CuciKita", 7);

    pdf.save(`Struk_${order.id}.pdf`);

  } catch (error) {
    console.error(error);
    alert("PDF gagal dibuat. Periksa koneksi internet lalu coba lagi.");
  }
}

// STATUS PESANAN
function statusClass(status) {
  switch (status) {
    case "Menunggu":
      return "status-menunggu";

    case "Diproses":
      return "status-diproses";

    case "Siap Diambil":
      return "status-siap";

    case "Selesai":
      return "status-selesai";

    default:
      return "status-menunggu";
  }
}

// TANGGAL DASHBOARD
function updateDateLabel() {
  const element = document.getElementById("todayText");

  if (element) {
    element.textContent = new Date().toLocaleDateString("id-ID", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric"
    });
  }
}

// DASHBOARD
function updateDashboard() {
  const orders = getOrders();

  const totalRevenue = orders.reduce(
    (sum, order) => sum + Number(order.total || 0),
    0
  );

  const setText = (id, value) => {
    const el = document.getElementById(id);
    if (el) el.textContent = value;
  };

  setText("statOrders", orders.length);

  setText(
    "statProcess",
    orders.filter(o => o.status === "Diproses").length
  );

  setText(
    "statReady",
    orders.filter(o => o.status === "Siap Diambil").length
  );

  setText("statRevenue", rupiah(totalRevenue));

  const recent = document.getElementById("recentOrders");
  if (!recent) return;

  const latest = [...orders]
    .sort((a, b) => b.createdAt - a.createdAt)
    .slice(0, 5);

  if (!latest.length) {
    recent.innerHTML = `
      <tr>
        <td colspan="5" class="empty-cell">
          Belum ada pesanan. Mulai dengan membuat pesanan baru.
        </td>
      </tr>
    `;
    return;
  }

  recent.innerHTML = latest.map(order => `
    <tr>
      <td>
        <span class="order-id">${escapeHTML(order.id)}</span>
      </td>

      <td>
        <div class="customer-cell">
          <strong>${escapeHTML(order.customer)}</strong>
          <small>${escapeHTML(order.phone)}</small>
        </div>
      </td>

      <td>${escapeHTML(order.service)}</td>
      <td>${rupiah(order.total)}</td>

      <td>
        <span class="status ${statusClass(order.status)}">
          ${escapeHTML(order.status)}
        </span>
      </td>
    </tr>
  `).join("");
}

// HITUNG HARGA OTOMATIS
function updatePriceSummary() {
  const serviceEl = document.getElementById("service");
  const weightEl = document.getElementById("weight");

  if (!serviceEl || !weightEl) return;

  const service = serviceEl.value;
  const weight = Math.max(0, Number(weightEl.value) || 0);
  const price = SERVICE_PRICES[service] || 0;
  const total = price * weight;

  document.getElementById("summaryService").textContent =
    service || "Belum memilih layanan";

  document.getElementById("summaryRate").textContent =
    price ? `${rupiah(price)} per kilogram` : "Pilih layanan terlebih dahulu";

  document.getElementById("summaryWeight").textContent =
    `${weight} kg`;

  document.getElementById("summaryPrice").textContent =
    rupiah(price);

  document.getElementById("summaryTotal").textContent =
    rupiah(total);
}

// VALIDASI FORM
function showFieldError(id, message) {
  const el = document.getElementById(id);
  if (el) el.textContent = message;
}

function validateBooking(data) {
  let valid = true;

  const name = data.customer.trim();
  const phone = data.phone.replace(/\D/g, "");
  const weight = Number(data.weight);

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const selectedDate = new Date(`${data.pickupDate}T00:00:00`);

  [
    "nameError",
    "phoneError",
    "serviceError",
    "weightError",
    "dateError"
  ].forEach(id => showFieldError(id, ""));

  if (name.length < 3) {
    showFieldError(
      "nameError",
      "Nama minimal terdiri dari 3 karakter."
    );
    valid = false;
  }

  if (!/^08\d{8,11}$/.test(phone)) {
    showFieldError(
      "phoneError",
      "Nomor HP harus 10–13 digit dan diawali 08."
    );
    valid = false;
  }

  if (!Object.prototype.hasOwnProperty.call(SERVICE_PRICES, data.service)) {
    showFieldError(
      "serviceError",
      "Silakan pilih jenis layanan."
    );
    valid = false;
  }

  if (!Number.isFinite(weight) || weight < 1 || weight > 100) {
    showFieldError(
      "weightError",
      "Berat cucian minimal 1 kg dan maksimal 100 kg."
    );
    valid = false;
  }

  if (!data.pickupDate || selectedDate < today) {
    showFieldError(
      "dateError",
      "Tanggal selesai tidak boleh sebelum hari ini."
    );
    valid = false;
  }

  return valid;
}

// SIMPAN PESANAN BARU
function handleBookingSubmit(event) {
  event.preventDefault();

  const form = event.currentTarget;

  const data = {
    customer: form.customerName.value,
    phone: form.phone.value.trim(),
    service: form.service.value,
    weight: form.weight.value,
    pickupDate: form.pickupDate.value,
    payment: form.payment.value,
    notes: form.notes.value.trim()
  };

  const feedback = document.getElementById("formFeedback");

  if (!validateBooking(data)) {
    feedback.style.color = "#d36d69";
    feedback.textContent =
      "Periksa kembali data yang masih belum sesuai.";
    return;
  }

  const price = SERVICE_PRICES[data.service];

  const order = {
    id: generateOrderId(),
    customer: data.customer.trim(),
    phone: data.phone,
    service: data.service,
    weight: Number(data.weight),
    pickupDate: data.pickupDate,
    payment: data.payment,
    notes: data.notes,
    pricePerKg: price,
    total: price * Number(data.weight),
    status: "Menunggu",
    createdAt: Date.now()
  };

  const orders = getOrders();

  orders.push(order);
  saveOrders(orders);

  feedback.style.color = "#299572";
  feedback.textContent = `Pesanan ${order.id} berhasil disimpan!`;

  form.reset();
  updatePriceSummary();

  window.setTimeout(() => {
    window.location.href = "orders.html";
  }, 900);
}

// MENAMPILKAN DATA PESANAN
function renderOrders() {
  const body = document.getElementById("ordersTableBody");
  if (!body) return;

  const orders = [...getOrders()]
    .sort((a, b) => b.createdAt - a.createdAt);

  const search = (
    document.getElementById("searchOrder")?.value || ""
  ).toLowerCase().trim();

  const filter =
    document.getElementById("statusFilter")?.value || "Semua";

  const filtered = $(orders).filter(function() {
    const item = this;

    const matchesSearch =
      item.customer.toLowerCase().includes(search) ||
      item.id.toLowerCase().includes(search);

    const matchesStatus =
      filter === "Semua" || item.status === filter;

    return matchesSearch && matchesStatus;
  }).get();

  const count = (status) =>
    orders.filter(o => o.status === status).length;

  const setText = (id, value) => {
    const el = document.getElementById(id);
    if (el) el.textContent = value;
  };

  setText("orderCount", orders.length);
  setText("waitingCount", count("Menunggu"));
  setText("processingCount", count("Diproses"));
  setText("readyCount", count("Siap Diambil"));

  setText(
    "tableInfo",
    `Menampilkan ${filtered.length} dari ${orders.length} pesanan`
  );

  if (!filtered.length) {
    body.innerHTML = `
      <tr>
        <td colspan="8" class="empty-cell">
          ${orders.length
            ? "Pesanan tidak ditemukan."
            : "Belum ada data pesanan. Silakan buat pesanan baru."}
        </td>
      </tr>
    `;
    return;
  }

  body.innerHTML = filtered.map(order => `
    <tr>
      <td>
        <span class="order-id">${escapeHTML(order.id)}</span>
      </td>

      <td>
        <div class="customer-cell">
          <strong>${escapeHTML(order.customer)}</strong>
          <small>${escapeHTML(order.phone)}</small>
        </div>
      </td>

      <td>${escapeHTML(order.service)}</td>
      <td>${Number(order.weight)} kg</td>
      <td><strong>${rupiah(order.total)}</strong></td>
      <td>${formatDate(order.pickupDate)}</td>

      <td>
        <select
          class="status-select"
          data-status-id="${escapeHTML(order.id)}"
          aria-label="Ubah status ${escapeHTML(order.id)}"
        >
          ${["Menunggu", "Diproses", "Siap Diambil", "Selesai"]
            .map(s => `
              <option value="${s}" ${order.status === s ? "selected" : ""}>
                ${s}
              </option>
            `).join("")}
        </select>
      </td>

      <td>
        <div class="action-group">
          <button
            class="action-btn"
            data-detail-id="${escapeHTML(order.id)}"
            type="button"
          >Detail</button>

          <button
            class="action-btn"
            data-print-id="${escapeHTML(order.id)}"
            type="button"
          >Cetak</button>

          <button
            class="action-btn"
            data-pdf-id="${escapeHTML(order.id)}"
            type="button"
          >PDF</button>

          <button
            class="action-btn delete"
            data-delete-id="${escapeHTML(order.id)}"
            type="button"
          >Hapus</button>
        </div>
      </td>
    </tr>
  `).join("");
}

// UBAH STATUS PESANAN
function updateOrderStatus(id, status) {
  const orders = getOrders();

  const target = orders.find(order => order.id === id);
  if (!target) return;

  target.status = status;

  saveOrders(orders);
  renderOrders();
}

// HAPUS PESANAN
function deleteOrder(id) {
  const order = getOrders().find(item => item.id === id);
  if (!order) return;

  if (!window.confirm(
    `Hapus pesanan ${order.id} atas nama ${order.customer}?`
  )) return;

  saveOrders(
    getOrders().filter(item => item.id !== id)
  );

  renderOrders();
}

// DETAIL PESANAN
function showOrderDetail(id) {
  const order = getOrders().find(item => item.id === id);
  if (!order) return;

  const content = document.getElementById("modalContent");

  content.innerHTML = `
    <div class="detail-grid">

      <div class="detail-item">
        <small>ID Pesanan</small>
        <strong>${escapeHTML(order.id)}</strong>
      </div>

      <div class="detail-item">
        <small>Status</small>
        <strong>${escapeHTML(order.status)}</strong>
      </div>

      <div class="detail-item">
        <small>Nama Pelanggan</small>
        <strong>${escapeHTML(order.customer)}</strong>
      </div>

      <div class="detail-item">
        <small>Nomor WhatsApp</small>
        <strong>${escapeHTML(order.phone)}</strong>
      </div>

      <div class="detail-item">
        <small>Jenis Layanan</small>
        <strong>${escapeHTML(order.service)}</strong>
      </div>

      <div class="detail-item">
        <small>Berat Cucian</small>
        <strong>${Number(order.weight)} kg</strong>
      </div>

      <div class="detail-item">
        <small>Tanggal Selesai</small>
        <strong>${formatDate(order.pickupDate)}</strong>
      </div>

      <div class="detail-item">
        <small>Pembayaran</small>
        <strong>${escapeHTML(order.payment)}</strong>
      </div>

      <div class="detail-item">
        <small>Harga per Kg</small>
        <strong>${rupiah(order.pricePerKg)}</strong>
      </div>

      <div class="detail-item">
        <small>Total Pembayaran</small>
        <strong>${rupiah(order.total)}</strong>
      </div>

    </div>

    <div class="detail-notes">
      <strong>Catatan:</strong><br>
      ${escapeHTML(order.notes || "Tidak ada catatan tambahan.")}
    </div>

    <div class="action-group" style="margin-top:16px;">
      <button
        class="action-btn"
        data-print-id="${escapeHTML(order.id)}"
        type="button"
      >Cetak Struk</button>

      <button
        class="action-btn"
        data-pdf-id="${escapeHTML(order.id)}"
        type="button"
      >Download PDF</button>
    </div>
  `;

  const modal = document.getElementById("detailModal");

  modal.classList.add("show");
  modal.setAttribute("aria-hidden", "false");
}

// HALAMAN BOOKING
function initBookingPage() {
  const form = document.getElementById("bookingForm");
  if (!form) return;

  const dateInput = document.getElementById("pickupDate");

  dateInput.min = new Date().toISOString().split("T")[0];

  form.addEventListener("submit", handleBookingSubmit);

  document.getElementById("service")
    .addEventListener("change", updatePriceSummary);

  document.getElementById("weight")
    .addEventListener("input", updatePriceSummary);

  form.addEventListener("reset", () => {
    window.setTimeout(updatePriceSummary, 0);
  });
}

// HALAMAN DATA PESANAN
function initOrdersPage() {
  if (!document.getElementById("ordersTableBody")) return;

  renderOrders();

  const tableBody = document.getElementById("ordersTableBody");

  tableBody.addEventListener("click", event => {
    const detailButton = event.target.closest("[data-detail-id]");
    const deleteButton = event.target.closest("[data-delete-id]");
    const printButton = event.target.closest("[data-print-id]");
    const pdfButton = event.target.closest("[data-pdf-id]");

    if (detailButton) {
      showOrderDetail(detailButton.dataset.detailId);
    }

    if (deleteButton) {
      deleteOrder(deleteButton.dataset.deleteId);
    }

    if (printButton) {
      printReceipt(printButton.dataset.printId);
    }

    if (pdfButton) {
      downloadReceiptPDF(pdfButton.dataset.pdfId);
    }
  });

  tableBody.addEventListener("change", event => {
    if (event.target.matches("[data-status-id]")) {
      updateOrderStatus(
        event.target.dataset.statusId,
        event.target.value
      );
    }
  });

  $("#searchOrder").on("input", renderOrders);
  $("#statusFilter").on("change", renderOrders);

  document.getElementById("clearAllOrders")
    .addEventListener("click", () => {
      const orders = getOrders();

      if (!orders.length) {
        alert("Belum ada data yang dapat dihapus.");
        return;
      }

      if (confirm(
        "Yakin ingin menghapus seluruh data pesanan? Tindakan ini tidak dapat dibatalkan."
      )) {
        saveOrders([]);
        renderOrders();
      }
    });

  const modal = document.getElementById("detailModal");
  const modalContent = document.getElementById("modalContent");

  if (modalContent) {
    modalContent.addEventListener("click", event => {
      const printButton = event.target.closest("[data-print-id]");
      const pdfButton = event.target.closest("[data-pdf-id]");

      if (printButton) {
        printReceipt(printButton.dataset.printId);
      }

      if (pdfButton) {
        downloadReceiptPDF(pdfButton.dataset.pdfId);
      }
    });
  }

  document.getElementById("closeModal")
    .addEventListener("click", () => {
      modal.classList.remove("show");
      modal.setAttribute("aria-hidden", "true");
    });

  modal.addEventListener("click", event => {
    if (event.target === modal) {
      modal.classList.remove("show");
      modal.setAttribute("aria-hidden", "true");
    }
  });
}

// MENU SIDEBAR
function initSidebar() {
  const toggle = document.getElementById("menuToggle");
  const sidebar = document.getElementById("sidebar");

  if (toggle && sidebar) {
    toggle.addEventListener("click", () => {
      sidebar.classList.toggle("open");
    });

    document.addEventListener("click", event => {
      if (
        window.innerWidth <= 900 &&
        sidebar.classList.contains("open") &&
        !sidebar.contains(event.target) &&
        !toggle.contains(event.target)
      ) {
        sidebar.classList.remove("open");
      }
    });
  }
}

// MENJALANKAN PROGRAM
document.addEventListener("DOMContentLoaded", () => {
  updateDateLabel();
  initSidebar();

  const page = document.body.dataset.page;

  if (page === "dashboard") {
    updateDashboard();
  }

  if (page === "booking") {
    initBookingPage();
  }

  if (page === "orders") {
    initOrdersPage();
  }
});