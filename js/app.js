        // Dữ liệu mặc định
        const TIME_SLOTS = [
            '00:00 - 01:00',
            '01:00 - 02:00',
            '02:00 - 03:00',
            '03:00 - 04:00',
            '04:00 - 05:00',
            '05:00 - 06:00',
            '06:00 - 07:00',
            '07:00 - 08:00',
            '08:00 - 09:00',
            '09:00 - 10:00',
            '10:00 - 11:00',
            '11:00 - 12:00',
            '12:00 - 13:00',
            '13:00 - 14:00',
            '14:00 - 15:00',
            '15:00 - 16:00',
            '16:00 - 17:00',
            '17:00 - 18:00',
            '18:00 - 19:00',
            '19:00 - 20:00',
            '20:00 - 21:00',
            '21:00 - 22:00',
            '22:00 - 23:00',
            '23:00 - 00:00'
        ];

        const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
        const DAY_NAMES = {
            'Monday': 'Thứ 2',
            'Tuesday': 'Thứ 3',
            'Wednesday': 'Thứ 4',
            'Thursday': 'Thứ 5',
            'Friday': 'Thứ 6',
            'Saturday': 'Thứ 7',
            'Sunday': 'CN'
        };

        const COLORS = [
            '#4CAF50', '#2196F3', '#FF9800', '#E91E63',
            '#9C27B0', '#00BCD4', '#FFEB3B', '#FF5722',
            '#795548', '#607D8B', '#3F51B5', '#8BC34A'
        ];

        // State
        let subjects = [];
        let editingSubjectId = null;
        let deleteSubjectId = null;

        // Load dữ liệu từ localStorage
        function loadData() {
            const saved = localStorage.getItem('timetableData');
            if (saved) {
                subjects = JSON.parse(saved);
            }
        }

        // Lưu dữ liệu vào localStorage
        function saveData() {
            localStorage.setItem('timetableData', JSON.stringify(subjects));
        }

        // Render bảng thời khóa biểu
        function renderTimetable() {
            const timetable = document.getElementById('timetable');
            timetable.innerHTML = '';

            // Header row
            const headerCell = document.createElement('div');
            headerCell.className = 'timetable-cell header';
            headerCell.textContent = 'Giờ';
            timetable.appendChild(headerCell);

            DAYS.forEach(day => {
                const dayCell = document.createElement('div');
                dayCell.className = 'timetable-cell header';
                dayCell.textContent = DAY_NAMES[day];
                timetable.appendChild(dayCell);
            });

            // Time slots và subjects
            TIME_SLOTS.forEach(timeSlot => {
                const timeCell = document.createElement('div');
                timeCell.className = 'timetable-cell time-slot';
                timeCell.textContent = timeSlot;
                timetable.appendChild(timeCell);

                DAYS.forEach(day => {
                    const cell = document.createElement('div');
                    cell.className = 'timetable-cell';

                    const subject = findSubjectForSlot(day, timeSlot);
                    if (subject) {
                        const card = createSubjectCard(subject);
                        cell.appendChild(card);
                    }

                    timetable.appendChild(cell);
                });
            });
        }

        // Tìm môn học cho slot cụ thể
        function findSubjectForSlot(day, timeSlot) {
            const [slotStart, slotEnd] = timeSlot.split(' - ').map(t => t.trim());

            return subjects.find(subject => {
                if (subject.day !== day) return false;

                const subjectStart = subject.startTime;
                const subjectEnd = subject.endTime;

                return (
                    (subjectStart >= slotStart && subjectStart < slotEnd) ||
                    (subjectEnd > slotStart && subjectEnd <= slotEnd) ||
                    (subjectStart <= slotStart && subjectEnd >= slotEnd)
                );
            });
        }

        // Tạo thẻ môn học
        function createSubjectCard(subject) {
            const card = document.createElement('div');
            card.className = 'subject-card';
            card.style.borderLeftColor = subject.color;
            card.style.color = subject.color;

            // Kiểm tra tiết học hiện tại
            if (isCurrentSubject(subject)) {
                card.classList.add('current');
            }

            card.innerHTML = `
                <div class="subject-name">${subject.subject}</div>
                <div class="subject-time">${subject.startTime} - ${subject.endTime}</div>
                ${subject.room ? `<div class="subject-room">📍 ${subject.room}</div>` : ''}
            `;

            card.addEventListener('click', () => openEditModal(subject));

            return card;
        }

        // Kiểm tra tiết học hiện tại
        function isCurrentSubject(subject) {
            const now = new Date();
            const currentDay = DAYS[now.getDay() - 1]; // Monday = 0
            const currentTime = now.getHours().toString().padStart(2, '0') + ':' +
                now.getMinutes().toString().padStart(2, '0');

            return subject.day === currentDay &&
                currentTime >= subject.startTime &&
                currentTime <= subject.endTime;
        }

        // Mở modal thêm môn
        function openAddModal() {
            editingSubjectId = null;
            document.getElementById('modalTitle').textContent = 'Thêm môn học';
            document.getElementById('subjectForm').reset();
            document.getElementById('deleteBtn').style.display = 'none';
            document.getElementById('subjectModal').classList.add('active');

            // Select màu đầu tiên
            const firstColor = document.querySelector('.color-option');
            if (firstColor) firstColor.click();
        }

        // Mở modal sửa môn
        function openEditModal(subject) {
            editingSubjectId = subject.id;
            document.getElementById('modalTitle').textContent = 'Sửa môn học';
            document.getElementById('subjectId').value = subject.id;
            document.getElementById('subjectName').value = subject.subject;
            document.getElementById('subjectDay').value = subject.day;
            document.getElementById('startTime').value = subject.startTime;
            document.getElementById('endTime').value = subject.endTime;
            document.getElementById('subjectRoom').value = subject.room || '';
            document.getElementById('deleteBtn').style.display = 'block';

            // Select màu hiện tại
            document.querySelectorAll('.color-option').forEach(option => {
                option.classList.toggle('selected', option.dataset.color === subject.color);
            });

            document.getElementById('subjectModal').classList.add('active');
        }

        // Đóng modal
        function closeModal() {
            document.getElementById('subjectModal').classList.remove('active');
            document.getElementById('confirmModal').classList.remove('active');
        }

        // Render color picker
        function renderColorPicker() {
            const picker = document.getElementById('colorPicker');
            picker.innerHTML = '';

            COLORS.forEach((color, index) => {
                const option = document.createElement('div');
                option.className = 'color-option';
                option.style.background = color;
                option.dataset.color = color;

                if (index === 0) option.classList.add('selected');

                option.addEventListener('click', () => {
                    document.querySelectorAll('.color-option').forEach(o =>
                        o.classList.remove('selected')
                    );
                    option.classList.add('selected');
                });

                picker.appendChild(option);
            });
        }

        // Render time options
        function renderTimeOptions() {
            const startSelect = document.getElementById('startTime');
            const endSelect = document.getElementById('endTime');

            const times = [
                '00:00', '00:30', '01:00', '01,30', '02:00', '02:30',
                '03:00', '03:30', '04:00', '04:30', '05:00',
                '06:00', '06:30', '07:00', '07:30', '08:00', '08:30',
                '09:00', '09:30', '10:00', '10:30', '11:00', '11:30',
                '12:00', '12:30', '13:00', '13:30', '14:00', '14:30',
                '15:00', '15:30', '16:00', '16:30', '17:00', '17:30',
                '18:00', '18:30', '19:00', '19:30', '20:00', '20:30',
                '21:00', '21:30', '22:00', '22:30', '23:00', '23:30'
            ];

            times.forEach(time => {
                const option1 = document.createElement('option');
                option1.value = time;
                option1.textContent = time;
                startSelect.appendChild(option1);

                const option2 = document.createElement('option');
                option2.value = time;
                option2.textContent = time;
                endSelect.appendChild(option2);
            });
        }

        // Lưu môn học
        function saveSubject(e) {
            e.preventDefault();

            const selectedColor = document.querySelector('.color-option.selected');

            const subjectData = {
                id: editingSubjectId || Date.now(),
                subject: document.getElementById('subjectName').value,
                day: document.getElementById('subjectDay').value,
                startTime: document.getElementById('startTime').value,
                endTime: document.getElementById('endTime').value,
                room: document.getElementById('subjectRoom').value,
                color: selectedColor.dataset.color
            };

            if (editingSubjectId) {
                const index = subjects.findIndex(s => s.id === editingSubjectId);
                subjects[index] = subjectData;
            } else {
                subjects.push(subjectData);
            }

            saveData();
            renderTimetable();
            closeModal();
        }

        // Xóa môn học
        function deleteSubject() {
            if (!deleteSubjectId) return;

            subjects = subjects.filter(s => s.id !== deleteSubjectId);
            saveData();
            renderTimetable();
            closeModal();
            deleteSubjectId = null;
        }

        // Toggle theme
        function toggleTheme() {
            const body = document.body;
            const toggle = document.getElementById('themeToggle');

            body.classList.toggle('dark-mode');
            const isDark = body.classList.contains('dark-mode');
            toggle.textContent = isDark ? '☀️' : '🌙';

            localStorage.setItem('theme', isDark ? 'dark' : 'light');
        }

        // Load theme
        function loadTheme() {
            const theme = localStorage.getItem('theme');
            if (theme === 'dark') {
                document.body.classList.add('dark-mode');
                document.getElementById('themeToggle').textContent = '☀️';
            }
        }

        // Event listeners
        document.getElementById('addSubjectBtn').addEventListener('click', openAddModal);
        document.getElementById('closeModal').addEventListener('click', closeModal);
        document.getElementById('subjectForm').addEventListener('submit', saveSubject);
        document.getElementById('themeToggle').addEventListener('click', toggleTheme);

        document.getElementById('deleteBtn').addEventListener('click', () => {
            deleteSubjectId = editingSubjectId;
            document.getElementById('subjectModal').classList.remove('active');
            document.getElementById('confirmModal').classList.add('active');
        });

        document.getElementById('confirmDelete').addEventListener('click', deleteSubject);
        document.getElementById('cancelDelete').addEventListener('click', closeModal);

        // Click ngoài modal để đóng
        document.getElementById('subjectModal').addEventListener('click', (e) => {
            if (e.target.id === 'subjectModal') closeModal();
        });

        document.getElementById('confirmModal').addEventListener('click', (e) => {
            if (e.target.id === 'confirmModal') closeModal();
        });

        // Khởi động app
        function init() {
            loadTheme();
            loadData();
            renderColorPicker();
            renderTimeOptions();
            renderTimetable();

            // Cập nhật highlight tiết học hiện tại mỗi phút
            setInterval(() => {
                renderTimetable();
            }, 60000);
        }

        init();