/**
 * Formula 101 - Logic
 */

document.addEventListener('DOMContentLoaded', () => {
    // Elements
    const unitsInput = document.getElementById('units');
    const adrInput = document.getElementById('adr');
    const daysInput = document.getElementById('days');
    const avgStayInput = document.getElementById('avgStay');
    const currencyToggle = document.getElementById('currencyToggle');
    const resetBtn = document.getElementById('resetBtn');
    const copyTsvBtn = document.getElementById('copyTsvBtn');
    const exportCsvBtn = document.getElementById('exportCsvBtn');
    const exportPdfBtn = document.getElementById('exportPdfBtn');
    const shareBtn = document.getElementById('shareBtn');
    const shareModal = document.getElementById('shareModal');
    const closeModal = document.querySelector('.close-modal');
    const copyLinkBtn = document.getElementById('copyLinkBtn');
    const whatsappShareBtn = document.getElementById('whatsappShareBtn');
    const tableBody = document.getElementById('tableBody');
    const currencySymbols = document.querySelectorAll('.currency-symbol');

    // Dashboard Elements
    const dashCapacity = document.querySelector('#dash-capacity .stat-value');
    const dashRevenue = document.querySelector('#dash-revenue .stat-value');
    const dashRevenueCurrency = document.getElementById('dash-revenue-currency');
    const dashRes70 = document.querySelector('#dash-res-70 .stat-value');
    const dashResDay70 = document.querySelector('#dash-res-day-70 .stat-value');

    // State
    let isUSD = true;
    const occupancyScenarios = [100, 90, 80, 70, 60, 50, 40, 30, 20, 15, 10];

    // Functions
    const formatNumber = (num, decimals = 2) => {
        return new Intl.NumberFormat('es-AR', {
            minimumFractionDigits: decimals,
            maximumFractionDigits: decimals,
        }).format(num);
    };

    const formatCurrency = (num) => {
        return formatNumber(num, 2);
    };

    const updateCurrencyUI = () => {
        const symbol = isUSD ? 'USD' : 'ARS';
        currencySymbols.forEach(el => el.textContent = symbol);
        dashRevenueCurrency.textContent = symbol;
        calculate();
    };

    const validateInputs = () => {
        let isValid = true;
        const setError = (id, msg) => {
            const el = document.getElementById(`error-${id}`);
            if (el) el.textContent = msg;
            isValid = false;
        };

        // Clear errors
        document.querySelectorAll('.error-msg').forEach(el => el.textContent = '');

        const units = parseFloat(unitsInput.value);
        const adr = parseFloat(adrInput.value);
        const days = parseFloat(daysInput.value);
        const avgStay = parseFloat(avgStayInput.value);

        if (isNaN(units) || units < 1) setError('units', 'Mínimo 1 unidad');
        if (isNaN(adr) || adr < 0) setError('adr', 'ADR inválido');
        if (isNaN(days) || days < 1 || days > 31) setError('days', '1 a 31 días');
        if (isNaN(avgStay) || avgStay <= 0) setError('avgStay', 'La estadía promedio debe ser mayor a 0');

        return { isValid, units, adr, days, avgStay };
    };

    const calculate = () => {
        const { isValid, units, adr, days, avgStay } = validateInputs();

        if (!isValid) {
            // Reset table if invalid
            tableBody.innerHTML = '<tr><td colspan="6" style="text-align: center; color: var(--text-secondary); padding: 2rem;">Completa los datos arriba para ver resultados</td></tr>';
            dashCapacity.textContent = '0';
            dashRevenue.textContent = '$ 0';
            dashRes70.textContent = '0';
            dashResDay70.textContent = '0';
            return;
        }

        const monthlyCapacity = units * days;
        dashCapacity.textContent = formatNumber(monthlyCapacity, 0);
        dashRevenue.textContent = `$ ${formatCurrency(monthlyCapacity * adr)}`;

        tableBody.innerHTML = '';

        occupancyScenarios.forEach(occPercent => {
            const occ = occPercent / 100;
            const roomnights = monthlyCapacity * occ;
            const revenue = roomnights * adr;
            const revpar = adr * occ;
            const reservations = roomnights / avgStay;
            const resPerDay = reservations / days;

            // Highlight classes
            let rowClass = '';
            if (occPercent === 70) rowClass = 'row-warning';
            if (occPercent === 30) rowClass = 'row-success';

            // Special Case for Dashboard
            if (occPercent === 70) {
                dashRes70.textContent = formatNumber(reservations, 2);
                dashResDay70.textContent = formatNumber(resPerDay, 2);
            }

            const tr = document.createElement('tr');
            if (rowClass) tr.className = rowClass;
            tr.innerHTML = `
                <td><strong>${occPercent}%</strong></td>
                <td>${formatNumber(roomnights, 0)}</td>
                <td>$ ${formatCurrency(revenue)}</td>
                <td>$ ${formatCurrency(revpar)}</td>
                <td>${formatNumber(reservations, 2)}</td>
                <td>${formatNumber(resPerDay, 2)}</td>
            `;
            tableBody.appendChild(tr);
        });
    };

    const exportToPdf = () => {
        const element = document.querySelector('.table-container');
        const opt = {
            margin: 10,
            filename: `Formula101_Tabla_${new Date().toISOString().split('T')[0]}.pdf`,
            image: { type: 'jpeg', quality: 0.98 },
            html2canvas: { scale: 2, backgroundColor: '#000205' },
            jsPDF: { unit: 'mm', format: 'a4', orientation: 'landscape' }
        };

        // Estilo temporal para PDF para asegurar fondo oscuro y legibilidad
        const style = document.createElement('style');
        style.innerHTML = `
            .table-container { background-color: #000205 !important; border: 1px solid #00f2ff !important; padding: 20px !important; }
            table { width: 100% !important; color: #e0ffff !important; }
            th { color: #008891 !important; border-bottom: 1px solid rgba(0, 242, 255, 0.2) !important; }
            td { background: rgba(0, 20, 40, 1) !important; border: 1px solid rgba(0, 242, 255, 0.1) !important; }
        `;
        document.head.appendChild(style);

        html2pdf().set(opt).from(element).save().then(() => {
            document.head.removeChild(style);
        });
    };

    const exportToCsv = () => {
        const rows = generateDataArray();
        let csvContent = "data:text/csv;charset=utf-8,"
            + rows.map(e => e.join(",")).join("\n");
        const encodedUri = encodeURI(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", `formula101_proyeccion_${new Date().toISOString().split('T')[0]}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const copyToClipboard = () => {
        const rows = generateDataArray();
        const tsv = rows.map(e => e.join("\t")).join("\n");
        navigator.clipboard.writeText(tsv).then(() => {
            showToast(copyTsvBtn, '¡Copiado!');
        });
    };

    const showToast = (btn, text) => {
        const originalText = btn.textContent;
        btn.textContent = text;
        btn.classList.add('btn-secondary');
        setTimeout(() => {
            btn.textContent = originalText;
            btn.classList.remove('btn-secondary');
        }, 2000);
    };

    const shareOnWhatsapp = () => {
        const { units, adr, days } = validateInputs();
        const text = `📊 *Formula 101 - Proyección Hotelera*\nUnidades: ${units}\nADR: $${adr}\nDías: ${days}\n\nRevisa mi proyección aquí: ${window.location.href}`;
        const url = `https://wa.me/?text=${encodeURIComponent(text)}`;
        window.open(url, '_blank');
    };

    const generateDataArray = () => {
        const headers = ["% OCC", "Roomnights", "Revenue", "RevPAR x mes", "Reservas", "RSVAS X DIA"];
        const dataRows = [];
        const { isValid, units, adr, days, avgStay } = validateInputs();

        if (!isValid) return [headers];

        const monthlyCapacity = units * days;
        occupancyScenarios.forEach(occPercent => {
            const occ = occPercent / 100;
            const roomnights = monthlyCapacity * occ;
            const revenue = roomnights * adr;
            const revpar = adr * occ;
            const reservations = roomnights / avgStay;
            const resPerDay = reservations / days;

            dataRows.push([
                occPercent + "%",
                Math.round(roomnights),
                revenue.toFixed(2),
                revpar.toFixed(2),
                reservations.toFixed(2),
                resPerDay.toFixed(2)
            ]);
        });

        return [headers, ...dataRows];
    };

    // Events
    [unitsInput, adrInput, daysInput, avgStayInput].forEach(input => {
        input.addEventListener('input', calculate);
    });

    currencyToggle.addEventListener('change', (e) => {
        isUSD = e.target.checked;
        updateCurrencyUI();
    });

    resetBtn.addEventListener('click', () => {
        unitsInput.value = '';
        adrInput.value = '';
        daysInput.value = '';
        avgStayInput.value = '';
        calculate();
    });

    exportCsvBtn.addEventListener('click', exportToCsv);
    exportPdfBtn.addEventListener('click', exportToPdf);
    copyTsvBtn.addEventListener('click', copyToClipboard);

    shareBtn.addEventListener('click', () => {
        shareModal.style.display = 'flex';
    });

    closeModal.addEventListener('click', () => {
        shareModal.style.display = 'none';
    });

    window.addEventListener('click', (e) => {
        if (e.target === shareModal) {
            shareModal.style.display = 'none';
        }
    });

    copyLinkBtn.addEventListener('click', () => {
        navigator.clipboard.writeText(window.location.href).then(() => {
            showToast(copyLinkBtn, 'Enlace Copiado');
        });
    });

    whatsappShareBtn.addEventListener('click', shareOnWhatsapp);

    // Initial state
    calculate();
});
