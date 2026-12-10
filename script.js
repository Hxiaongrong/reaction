class ReactionSpeedTest {
    constructor() {
        this.testBox = document.getElementById('test-box');
        this.boxMain = this.testBox.querySelector('.box-main');
        this.boxSub = this.testBox.querySelector('.box-sub');
        this.boxExtra = this.testBox.querySelector('.box-extra');
        this.recordsEl = document.getElementById('records');
        this.resultPanel = document.getElementById('result-panel');
        this.hintEl = document.getElementById('hint');
        this.avgTimeEl = document.getElementById('avg-time');
        this.ratingBadge = document.getElementById('rating-badge');
        this.allRecords = document.getElementById('all-records');
        this.restartBtn = document.getElementById('restart-btn');
        this.totalRounds = 5;
        this.state = 'idle';
        this.timeoutId = null;
        this.greenTime = 0;
        this.currentRound = 0;
        this.times = [];
        this.recordItems = [];

        this.createRecords();
        this.bindEvents();
        this.renderRecords();
    }

    createRecords() {
        const fragment = document.createDocumentFragment();
        for (let i = 0; i < this.totalRounds; i++) {
            const item = document.createElement('div');
            const label = document.createElement('div');
            const value = document.createElement('div');

            item.className = 'record-item pending';
            label.className = 'record-label';
            value.className = 'record-value';
            label.textContent = `第 ${i + 1} 次`;
            value.textContent = '-';

            item.append(label, value);
            fragment.appendChild(item);
            this.recordItems.push({ item, value });
        }
        this.recordsEl.appendChild(fragment);
    }

    bindEvents() {
        this.testBox.addEventListener('click', () => {
            this.handleAction();
        });

        this.restartBtn.addEventListener('click', () => {
            this.init();
        });

        document.addEventListener('keydown', (event) => {
            if (event.code === 'Space' || event.code === 'Enter') {
                event.preventDefault();
                if (this.state !== 'done') {
                    this.handleAction();
                }
            }
        });
    }

    init() {
        this.state = 'idle';
        this.currentRound = 0;
        this.times = [];
        this.setBox('state-idle', '点击此处开始测试');
        this.resultPanel.style.display = 'none';
        this.hintEl.style.display = 'block';
        this.renderRecords();
    }

    setBox(className, main, sub = '', extra = '', extraClassName = '') {
        this.testBox.className = className;
        this.boxMain.className = 'box-main';
        this.boxSub.className = 'box-sub';
        this.boxExtra.className = extraClassName ? `box-extra ${extraClassName}` : 'box-extra';
        this.boxMain.textContent = main;
        this.boxSub.textContent = sub;
        this.boxExtra.textContent = extra;
    }

    renderRecords() {
        for (let i = 0; i < this.totalRounds; i++) {
            const record = this.recordItems[i];
            if (i < this.times.length) {
                record.item.className = 'record-item active';
                record.value.textContent = `${this.times[i]} ms`;
            } else if (i === this.currentRound && (this.state === 'waiting' || this.state === 'ready')) {
                record.item.className = 'record-item active';
                record.value.textContent = '...';
            } else {
                record.item.className = 'record-item pending';
                record.value.textContent = '-';
            }
        }
    }

    startWaiting() {
        this.state = 'waiting';
        this.setBox('state-waiting', '等待变绿...', '变绿后立即点击！');
        this.renderRecords();

        const delay = 1000 + Math.random() * 4000;
        this.timeoutId = setTimeout(() => {
            this.state = 'ready';
            this.greenTime = performance.now();
            this.setBox('state-ready', '🟢 点击！');
        }, delay);
    }

    recordReaction() {
        const reactionTime = Math.round(performance.now() - this.greenTime);
        this.times.push(reactionTime);
        this.currentRound++;

        this.state = 'result';
        this.setBox(
            'state-result',
            `${reactionTime}`,
            '毫秒 (ms)',
            this.currentRound < this.totalRounds ? '点击继续下一次' : '点击查看结果',
            'box-extra-large'
        );
        this.boxMain.className = 'box-main reaction-time';
        this.boxSub.className = 'box-sub reaction-unit';
        this.renderRecords();
    }

    showEarly() {
        if (this.timeoutId) {
            clearTimeout(this.timeoutId);
            this.timeoutId = null;
        }
        this.state = 'early';
        this.setBox('state-early', '⚠️ 太早了！', '还没变绿就点了', '点击重试本次');
    }

    showFinalResult() {
        this.state = 'done';
        this.setBox('state-done', '🎉 测试完成！', '查看下方结果');
        this.hintEl.style.display = 'none';

        const avg = Math.round(this.times.reduce((a, b) => a + b, 0) / this.times.length);
        const best = Math.min(...this.times);
        const worst = Math.max(...this.times);
        const rating = this.getRating(avg);

        this.avgTimeEl.textContent = `${avg} ms`;
        this.avgTimeEl.style.color = avg < 200 ? '#2ecc71' : avg < 350 ? '#3498db' : '#e74c3c';
        this.ratingBadge.className = `rating ${rating.className}`;
        this.ratingBadge.textContent = rating.text;
        this.allRecords.textContent = `最快: ${best} ms | 最慢: ${worst} ms\n各次: ${this.times.map((time) => `${time}ms`).join(' / ')}`;
        this.resultPanel.style.display = 'block';
        this.resultPanel.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }

    getRating(avg) {
        if (avg < 200) {
            return {
                text: '🏆 极快！你的反应速度超越大多数人',
                className: 'rating-fast'
            };
        }
        if (avg < 300) {
            return {
                text: '👍 不错！反应速度正常偏快',
                className: 'rating-normal'
            };
        }
        if (avg < 400) {
            return {
                text: '😊 一般水平，继续努力',
                className: 'rating-normal'
            };
        }
        return {
            text: '🐢 稍慢，多练习可以提升哦',
            className: 'rating-slow'
        };
    }

    handleAction() {
        switch (this.state) {
            case 'idle':
                this.startWaiting();
                break;
            case 'waiting':
                this.showEarly();
                break;
            case 'ready':
                this.recordReaction();
                break;
            case 'result':
                if (this.currentRound < this.totalRounds) {
                    this.startWaiting();
                } else {
                    this.showFinalResult();
                }
                break;
            case 'early':
                this.startWaiting();
                break;
            case 'done':
                break;
        }
    }
}

new ReactionSpeedTest();
