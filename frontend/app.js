document.addEventListener('DOMContentLoaded', () => {
    const API_URL = 'http://localhost:3000/api';
    const inmatesTableBody = document.getElementById('inmates-table-body');
    const totalResultsSpan = document.getElementById('total-results');
    const searchInput = document.getElementById('global-search');
    const emptyState = document.getElementById('empty-state');
    const registerModal = document.getElementById('register-modal');
    const detailModal = document.getElementById('detail-modal');
    const btnNewRecord = document.getElementById('nav-new-record');
    const btnCloseRegModal = document.getElementById('close-modal-btn');
    const btnCancelRegister = document.getElementById('cancel-register-btn');
    const btnCloseDetailModal = document.getElementById('close-detail-modal-btn');
    const registerForm = document.getElementById('register-form');
    const photoPreviewBox = document.getElementById('photo-preview-box');
    const photoInput = document.getElementById('foto');
    const imagePreview = document.getElementById('image-preview');
    const formMessage = document.getElementById('form-message');
    const submitBtn = document.getElementById('submit-btn');
    let searchTimeout = null;
    loadRecentInmates();
    async function loadRecentInmates() {
        try {
            const res = await fetch(`${API_URL}/inmates`);
            const data = await res.json();
            renderInmates(data, 'ingresos recientes');
        } catch (error) {
            console.error('Error loading inmates:', error);
            showErrorInGrid('No se pudo conectar con el servidor.');
        }
    }
    async function searchInmates(query) {
        if (!query.trim()) {
            loadRecentInmates();
            return;
        }
        try {
            const res = await fetch(`${API_URL}/inmates/search?q=${encodeURIComponent(query)}`);
            const data = await res.json();
            renderInmates(data, 'resultados de búsqueda');
        } catch (error) {
            console.error('Error searching:', error);
        }
    }
    searchInput.addEventListener('input', (e) => {
        clearTimeout(searchTimeout);
        const query = e.target.value;
        searchTimeout = setTimeout(() => {
            searchInmates(query);
        }, 300); 
    });
    function renderInmates(inmates, context) {
        inmatesTableBody.innerHTML = '';
        if (inmates.length === 0) {
            totalResultsSpan.textContent = `0 ${context}`;
            emptyState.classList.remove('hidden');
            document.querySelector('.table-responsive').classList.add('hidden');
            return;
        }
        emptyState.classList.add('hidden');
        document.querySelector('.table-responsive').classList.remove('hidden');
        totalResultsSpan.textContent = `${inmates.length} ${context}`;
        inmates.forEach((inmate) => {
            const tr = document.createElement('tr');
            tr.addEventListener('click', () => openDetailModal(inmate.id));
            const imgHtml = inmate.foto_url
                ? `<img src="http://localhost:3000${inmate.foto_url}" class="table-avatar" alt="${inmate.nombre}" loading="lazy">`
                : `<div class="table-avatar no-photo"><i class="ph ph-user"></i></div>`;
            let dateStr = 'Sin ingresos';
            if (inmate.ultimo_ingreso) {
                dateStr = new Date(inmate.ultimo_ingreso).toLocaleString('es-MX', {
                    year: 'numeric', month: 'short', day: 'numeric',
                    hour: '2-digit', minute: '2-digit'
                });
            }
            const badgeHtml = inmate.total_ingresos > 1
                ? `<span class="reincident-badge">Reincidente (${inmate.total_ingresos})</span>`
                : `<span class="first-time-badge">1er Ingreso</span>`;
            const motivoStr = inmate.ultimo_motivo ? inmate.ultimo_motivo : '<span class="text-secondary">Sin descripción</span>';
            tr.innerHTML = `
                <td>${imgHtml}</td>
                <td class="table-name">
                    ${inmate.nombre} ${inmate.apellido}
                    <div style="margin-top: 5px;">${badgeHtml}</div>
                </td>
                <td><span class="table-badge">${inmate.curp}</span></td>
                <td class="table-date">${dateStr}</td>
                <td><div style="max-width: 250px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;" title="${inmate.ultimo_motivo || ''}">${motivoStr}</div></td>
            `;
            inmatesTableBody.appendChild(tr);
        });
    }
    function showErrorInGrid(msg) {
        inmatesTableBody.innerHTML = '';
        emptyState.classList.remove('hidden');
        document.querySelector('.table-responsive').classList.add('hidden');
        emptyState.querySelector('h3').textContent = 'Error de Conexión';
        emptyState.querySelector('p').innerHTML = `${msg} <br><br> Asegúrese de que el backend (Node.js) esté corriendo.`;
    }
    function openRegisterModal() {
        registerForm.reset();
        imagePreview.src = '';
        imagePreview.classList.add('hidden');
        formMessage.className = 'form-message hidden';
        registerModal.classList.remove('hidden');
        document.getElementById('nombre').focus();
    }
    function closeRegisterModal() {
        registerModal.classList.add('hidden');
    }
    async function openDetailModal(perfilId) {
        try {
            const res = await fetch(`${API_URL}/inmates/${perfilId}`);
            if (!res.ok) throw new Error('Error fetching profile');
            const perfil = await res.json();
            document.getElementById('detail-nombre').textContent = `${perfil.nombre} ${perfil.apellido}`;
            document.getElementById('detail-curp').textContent = perfil.curp;
            const historyContainer = document.getElementById('historial-container');
            historyContainer.innerHTML = ''; // Clear previous
            if (perfil.historial_ingresos && perfil.historial_ingresos.length > 0) {
                perfil.historial_ingresos.forEach((ingreso, index) => {
                    const dateStr = new Date(ingreso.fecha_ingreso).toLocaleString('es-MX', {
                        year: 'numeric', month: 'long', day: 'numeric',
                        hour: '2-digit', minute: '2-digit'
                    });
                    const historyCard = document.createElement('div');
                    historyCard.className = 'history-item';
                    historyCard.innerHTML = `
                        <div class="history-header">
                            <span class="history-number">Ingreso #${perfil.historial_ingresos.length - index}</span>
                            <span class="history-date"><i class="ph ph-calendar-blank"></i> ${dateStr}</span>
                        </div>
                        <div class="history-body">
                            <strong>Motivo / Notas:</strong>
                            <p>${ingreso.motivo || 'Sin especificar.'}</p>
                        </div>
                    `;
                    historyContainer.appendChild(historyCard);
                });
            } else {
                historyContainer.innerHTML = '<p class="text-secondary">No hay ingresos registrados.</p>';
            }
            const imgEl = document.getElementById('detail-photo');
            const iconEl = document.getElementById('detail-no-photo-icon');
            if (perfil.foto_url) {
                imgEl.src = `http://localhost:3000${perfil.foto_url}`;
                imgEl.classList.remove('hidden');
                iconEl.classList.add('hidden');
            } else {
                imgEl.src = '';
                imgEl.classList.add('hidden');
                iconEl.classList.remove('hidden');
            }
            detailModal.classList.remove('hidden');
        } catch (error) {
            console.error(error);
            alert('Error al cargar los detalles del expediente.');
        }
    }
    function closeDetailModal() {
        detailModal.classList.add('hidden');
    }
    btnNewRecord.addEventListener('click', openRegisterModal);
    btnCloseRegModal.addEventListener('click', closeRegisterModal);
    btnCancelRegister.addEventListener('click', closeRegisterModal);
    btnCloseDetailModal.addEventListener('click', closeDetailModal);
    photoPreviewBox.addEventListener('click', () => {
        photoInput.click();
    });
    photoInput.addEventListener('change', (e) => {
        if (e.target.files && e.target.files[0]) {
            const reader = new FileReader();
            reader.onload = function (evt) {
                imagePreview.src = evt.target.result;
                imagePreview.classList.remove('hidden');
            }
            reader.readAsDataURL(e.target.files[0]);
        }
    });
    registerForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const curpField = document.getElementById('curp').value.trim();
        if (curpField.length < 18) {
            showMessage('error', 'La CURP debe ser de exactamente 18 caracteres.');
            return;
        }
        const fotoFile = photoInput.files[0];
        if (!fotoFile) {
            showMessage('error', 'Debe adjuntar una fotografía del reo.');
            return;
        }
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<i class="ph ph-spinner ph-spin"></i> Guardando...';
        try {
            const formData = new FormData(registerForm);
            const res = await fetch(`${API_URL}/inmates`, {
                method: 'POST',
                body: formData
            });
            const data = await res.json();
            if (res.ok) {
                showMessage('success', data.message || 'Operación exitosa.');
                searchInput.value = '';
                await loadRecentInmates();
                // Close modal after 2s
                setTimeout(() => {
                    closeRegisterModal();
                    submitBtn.disabled = false;
                    submitBtn.innerHTML = '<i class="ph ph-floppy-disk"></i> Guardar Ingreso';
                }, 2000);
            } else {
                showMessage('error', data.error || 'Ocurrió un error al guardar el registro.');
                submitBtn.disabled = false;
                submitBtn.innerHTML = '<i class="ph ph-floppy-disk"></i> Guardar Ingreso';
            }
        } catch (error) {
            console.error('Error submitting form:', error);
            showMessage('error', 'Error de red al intentar guardar el registro.');
            submitBtn.disabled = false;
            submitBtn.innerHTML = '<i class="ph ph-floppy-disk"></i> Guardar Ingreso';
        }
    });
    function showMessage(type, text) {
        formMessage.textContent = text;
        formMessage.className = `form-message ${type}`;
    }
});
