document.addEventListener('DOMContentLoaded', () => {
   
    const path = window.location.href.toLowerCase();
    const isPage = (name) => path.includes(name.toLowerCase());

 
    const showAlert = (message, type = 'error') => {
        const alertElement = document.getElementById('customAlert');
        const msgSpan = document.getElementById('alertMessage');
        if (alertElement && msgSpan) {
            msgSpan.innerText = message;
            alertElement.className = `alert alert-${type}`;
            alertElement.style.display = 'block';
            setTimeout(() => {
                alertElement.style.display = 'none';
            }, 3000);
        } else {
            window.alert(message);
        }
    };


    window.exportToPDF = (filename) => {
        const element = document.querySelector('.main-content');
        const opt = {
            margin:       10,
            filename:     `${filename}.pdf`,
            image:        { type: 'jpeg', quality: 0.98 },
            html2canvas:  { scale: 2, useCORS: true },
            jsPDF:        { unit: 'mm', format: 'a4', orientation: 'portrait' }
        };

        
        const buttons = element.querySelectorAll('button');
        buttons.forEach(btn => btn.style.display = 'none');

        html2pdf().set(opt).from(element).save().then(() => {
            buttons.forEach(btn => btn.style.display = 'block');
            showAlert("PDF Berhasil diunduh!", "success");
        });
    };

    
    const setupModals = () => {
        const modals = document.querySelectorAll('.modal');
        const closeBtns = document.querySelectorAll('.close-btn');

        closeBtns.forEach(btn => {
            btn.onclick = () => {
                modals.forEach(m => m.style.display = 'none');
            }
        });

        window.onclick = (event) => {
            if (event.target.classList.contains('modal')) {
                event.target.style.display = 'none';
            }
        };
    };
    setupModals();

    
    const sidebarToggle = document.getElementById('sidebarToggle');
    const sidebar = document.querySelector('.sidebar');
    if (sidebarToggle && sidebar) {
        sidebarToggle.onclick = () => {
            sidebar.classList.toggle('active');
            const icon = sidebarToggle.querySelector('i');
            icon.classList.toggle('fa-bars');
            icon.classList.toggle('fa-times');
        };
    }

    const updateHeaderUser = () => {
        const user = JSON.parse(localStorage.getItem('sitta_user')) || null;
        if (!user) return;

        const userNameSpan = document.getElementById('userName');
        if (userNameSpan) {
            userNameSpan.innerText = user.nama;
        }

        const userAvatar = document.querySelector('.user-profile > div');
        if (userAvatar) {
            const initials = user.nama
                .split(' ')
                .map(part => part.charAt(0))
                .join('')
                .toUpperCase()
                .slice(0, 2);
            userAvatar.innerText = initials;
        }
    };
    updateHeaderUser();

    
    if (isPage('index.html') || isPage('login.html') || path.endsWith('/')) {
        const loginForm = document.getElementById('loginForm');
        if (loginForm) {
            loginForm.onsubmit = (e) => {
                e.preventDefault();
                const email = document.getElementById('email').value;
                const password = document.getElementById('password').value;

                const user = dataPengguna.find(u => u.email === email && u.password === password);
                if (user) {
                    localStorage.setItem('sitta_user', JSON.stringify(user));
                    window.location.href = 'dashboard.html';
                } else {
                    showAlert("email/password yang anda masukkan salah");
                }
            };
        }

        
        const btnLupa = document.getElementById('openLupa');
        const btnDaftar = document.getElementById('openDaftar');
        if (btnLupa) btnLupa.onclick = () => document.getElementById('modalLupa').style.display = 'block';
        if (btnDaftar) btnDaftar.onclick = () => document.getElementById('modalDaftar').style.display = 'block';
    }

    if (isPage('dashboard.html') || isPage('tracking.html')) {
       
        const savedData = localStorage.getItem('sitta_stok');
        let currentStok = dataBahanAjar;
        if (savedData) {
            currentStok = JSON.parse(savedData);
        }

       
        if (isPage('dashboard.html')) {
            const updateDashboardStats = () => {
                const totalBuku = currentStok.reduce((acc, curr) => acc + curr.stok, 0);
                const statTotal = document.getElementById('statTotalBuku');
                if (statTotal) statTotal.innerText = totalBuku.toLocaleString('id-ID');
            };

            const updateGreeting = () => {
                const greetingText = document.getElementById('greetingText');
                const currentTimeText = document.getElementById('currentTimeText');
                const userNameSpan = document.getElementById('userName');
                
                const user = JSON.parse(localStorage.getItem('sitta_user')) || { nama: 'Pengguna' };
                if (userNameSpan) userNameSpan.innerText = user.nama;

                const now = new Date();
                const hour = now.getHours();
                let greeting = "";

                if (hour >= 5 && hour < 12) greeting = "Selamat Pagi";
                else if (hour >= 12 && hour < 15) greeting = "Selamat Siang";
                else if (hour >= 15 && hour < 19) greeting = "Selamat Sore";
                else greeting = "Selamat Malam";

                if (greetingText) greetingText.innerText = `${greeting}, ${user.nama}!`;
                if (currentTimeText) currentTimeText.innerText = now.toLocaleDateString('id-ID', { 
                    weekday: 'long', 
                    year: 'numeric', 
                    month: 'long', 
                    day: 'numeric' 
                });
            };
            updateGreeting();
            updateDashboardStats();
        }


       
        window.searchTracking = () => {
            const input = document.getElementById('doNumberInput').value.trim();
            const resultDiv = document.getElementById('trackingResult');
            const noDataDiv = document.getElementById('noData');
            const historyList = document.getElementById('trackingHistory');

            const data = dataTracking[input];

            if (data) {
                noDataDiv.style.display = 'none';
                resultDiv.style.display = 'block';

                document.getElementById('resNama').innerText = data.nama;
                document.getElementById('resStatus').innerText = data.status;
                document.getElementById('resEkspedisi').innerText = data.ekspedisi;
                document.getElementById('resTanggal').innerText = data.tanggalKirim;
                document.getElementById('resTotal').innerText = data.total;

               
                let percent = "30%";
                if (data.status === "Dalam Perjalanan") percent = "65%";
                if (data.status === "Dikirim" || data.status === "Diterima") percent = "100%";
                
                document.getElementById('resPercent').innerText = percent;
                document.getElementById('resProgressFill').style.width = percent;

              
                historyList.innerHTML = '';
                data.perjalanan.forEach(step => {
                    const li = document.createElement('li');
                    li.style.padding = '10px 0';
                    li.style.borderLeft = '2px solid #ddd';
                    li.style.paddingLeft = '15px';
                    li.style.position = 'relative';
                    li.style.marginBottom = '10px';
                    li.innerHTML = `
                        <div style="font-weight: 600; font-size: 0.85rem;">${step.waktu}</div>
                        <div style="font-size: 0.9rem;">${step.keterangan}</div>
                        <div style="position: absolute; left: -6px; top: 12px; width: 10px; height: 10px; border-radius: 50%; background: var(--primary-blue);"></div>
                    `;
                    historyList.appendChild(li);
                });
            } else {
                resultDiv.style.display = 'none';
                noDataDiv.style.display = 'block';
            }
        };
    }

   
    if (isPage('stok.html')) {
        const tableBody = document.getElementById('stokTableBody');
        const btnTambah = document.getElementById('btnTambahStok');
        const modalStok = document.getElementById('modalStok');
        const formStok = document.getElementById('formTambahStok');
        let editIndex = -1;

      
        const savedData = localStorage.getItem('sitta_stok');
        if (savedData) {
            dataBahanAjar = JSON.parse(savedData);
        }

        const saveData = () => {
            localStorage.setItem('sitta_stok', JSON.stringify(dataBahanAjar));
        };

        const renderTable = () => {
            if (!tableBody) return;
            tableBody.innerHTML = '';
            dataBahanAjar.forEach((item, index) => {
                const row = document.createElement('tr');
                row.innerHTML = `
                    <td data-label="No">${index + 1}</td>
                    <td data-label="Cover"><img src="${item.cover}" alt="${item.namaBarang}" style="width: 50px; height: 70px; object-fit: cover; border-radius: 4px;"></td>
                    <td data-label="Lokasi">${item.kodeLokasi}</td>
                    <td data-label="Kode">${item.kodeBarang}</td>
                    <td data-label="Nama">${item.namaBarang}</td>
                    <td data-label="Jenis">${item.jenisBarang}</td>
                    <td data-label="Edisi">${item.edisi}</td>
                    <td data-label="Stok" style="font-weight: bold; color: var(--primary-blue);">${item.stok}</td>
                    <td data-label="Aksi">
                        <div style="display: flex; gap: 5px; justify-content: flex-end;">
                            <button type="button" onclick="editItem(${index})" class="btn" style="padding: 5px 10px; background: var(--primary-yellow); color: var(--primary-blue); font-size: 0.8rem;"><i class="fas fa-edit"></i></button>
                            <button type="button" onclick="confirmDelete(${index})" class="btn" style="padding: 5px 10px; background: var(--error-red); font-size: 0.8rem;"><i class="fas fa-trash"></i></button>
                        </div>
                    </td>
                `;
                tableBody.appendChild(row);
            });
        };

        window.confirmDelete = (index) => {
            const modal = document.getElementById('modalDelete');
            const confirmBtn = document.getElementById('confirmDeleteBtn');
            modal.style.display = 'block';
            
            
            confirmBtn.onclick = (e) => {
                e.preventDefault();
                dataBahanAjar.splice(index, 1);
                saveData(); // Persistent save
                renderTable();
                modal.style.display = 'none';
                showAlert("Data berhasil dihapus", "success");
            };
        };

        window.editItem = (index) => {
            editIndex = index;
            const item = dataBahanAjar[index];
            document.getElementById('inpLokasi').value = item.kodeLokasi;
            document.getElementById('inpKode').value = item.kodeBarang;
            document.getElementById('inpNama').value = item.namaBarang;
            document.getElementById('inpJenis').value = item.jenisBarang;
            document.getElementById('inpEdisi').value = item.edisi;
            document.getElementById('inpJumlah').value = item.stok;
            
            const preview = document.getElementById('imgPreview');
            const previewCont = document.getElementById('imgPreviewContainer');
            if (item.cover) {
                preview.src = item.cover;
                previewCont.style.display = 'block';
            } else {
                previewCont.style.display = 'none';
            }

            document.querySelector('#modalStok h3').innerText = "Edit Data Stok";
            modalStok.style.display = 'block';
        };

        if (btnTambah) {
            btnTambah.onclick = () => {
                editIndex = -1;
                formStok.reset();
                document.getElementById('imgPreviewContainer').style.display = 'none';
                document.querySelector('#modalStok h3').innerText = "Tambah Baris Stok Baru";
                modalStok.style.display = 'block';
            };
        }

        if (formStok) {
            formStok.onsubmit = (e) => {
                e.preventDefault();
                const fileInput = document.getElementById('inpFile');
                const save = (coverUrl) => {
                    const itemData = {
                        kodeLokasi: document.getElementById('inpLokasi').value,
                        kodeBarang: document.getElementById('inpKode').value,
                        namaBarang: document.getElementById('inpNama').value,
                        jenisBarang: document.getElementById('inpJenis').value,
                        edisi: document.getElementById('inpEdisi').value,
                        stok: parseInt(document.getElementById('inpJumlah').value),
                        cover: coverUrl || (editIndex > -1 ? dataBahanAjar[editIndex].cover : "img/bahan_ajar.png")
                    };

                    if (editIndex > -1) {
                        dataBahanAjar[editIndex] = itemData;
                        showAlert("Data berhasil diperbarui!", "success");
                    } else {
                        dataBahanAjar.push(itemData);
                        showAlert("Data berhasil ditambahkan!", "success");
                    }

                    saveData(); 
                    renderTable();
                    modalStok.style.display = 'none';
                    formStok.reset();
                };

                if (fileInput.files && fileInput.files[0]) {
                    const reader = new FileReader();
                    reader.onload = (event) => save(event.target.result);
                    reader.readAsDataURL(fileInput.files[0]);
                } else {
                    save();
                }
            };

          
            document.getElementById('inpFile').onchange = (e) => {
                const preview = document.getElementById('imgPreview');
                const previewCont = document.getElementById('imgPreviewContainer');
                if (e.target.files && e.target.files[0]) {
                    const reader = new FileReader();
                    reader.onload = (event) => {
                        preview.src = event.target.result;
                        previewCont.style.display = 'block';
                    };
                    reader.readAsDataURL(e.target.files[0]);
                }
            };
        }
        renderTable();
    }


    
    if (isPage('laporan.html')) {
        const monContainer = document.getElementById('monitoringContainer');
        const rekapBody = document.getElementById('rekapTableBody');

        if (monContainer) {
            monContainer.innerHTML = '';
            dataMonitoring.forEach(item => {
                const div = document.createElement('div');
                div.className = 'progress-item';
                div.style.marginBottom = '20px';
                div.innerHTML = `
                    <div style="display: flex; justify-content: space-between; margin-bottom: 5px;">
                        <span>${item.lokasi}</span>
                        <span style="font-weight: bold;">${item.progress}%</span>
                    </div>
                    <div class="progress-bar"><div class="progress-fill" style="width: ${item.progress}%;"></div></div>
                `;
                monContainer.appendChild(div);
            });
        }

        if (rekapBody) {
            rekapBody.innerHTML = '';
            dataRekap.forEach(item => {
                const row = document.createElement('tr');
                row.innerHTML = `
                    <td data-label="Bulan">${item.bulan}</td>
                    <td data-label="Total DO">${item.total}</td>
                    <td data-label="Terkirim">${item.terkirim}</td>
                    <td data-label="Dalam Proses">${item.pending}</td>
                `;
                rekapBody.appendChild(row);
            });
        }
    }

    
    if (isPage('histori.html')) {
        const historiBody = document.getElementById('historiTableBody');
        if (historiBody) {
            historiBody.innerHTML = '';
            dataHistori.forEach(item => {
                const row = document.createElement('tr');
                const statusColor = item.status === 'Selesai' ? 'var(--success-green)' : 'var(--primary-yellow)';
                row.innerHTML = `
                    <td data-label="No DO">${item.noDO}</td>
                    <td data-label="Tanggal">${item.tanggal}</td>
                    <td data-label="Tujuan">${item.tujuan}</td>
                    <td data-label="Jumlah">${item.jumlah}</td>
                    <td data-label="Status"><span style="color: ${statusColor}; font-weight: 600;">${item.status}</span></td>
                `;
                historiBody.appendChild(row);
            });
        }
    }
    
});
