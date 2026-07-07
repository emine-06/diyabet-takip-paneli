// 📊 ANLIK GRAFİK İLKLENDİRME (Başta temiz başlar)
const ctxSeker = document.getElementById('sekerChart').getContext('2d');
const sekerChart = new Chart(ctxSeker, {
    type: 'line',
    data: {
        labels: ['Başlangıç'],
        datasets: [{
            label: 'Glukoz (mg/dL)',
            data: [70],
            borderColor: '#00e5ff',
            backgroundColor: 'rgba(0, 229, 255, 0.05)',
            tension: 0.4,
            fill: true
        }]
    },
    options: { 
        responsive: true,
        maintainAspectRatio: false
    }
});

// 🧮 YAŞ GRUPLARINA GÖRE BMI DEĞERLENDİREN AKILLI HESAPLAMA FONKSİYONU
function bmiHesapla() {
    let boyVal = document.getElementById('bmi-boy').value;
    let kiloVal = document.getElementById('bmi-kilo').value;
    let yas = parseInt(document.getElementById('age').value) || 20;

    if (!boyVal || !kiloVal) {
        document.getElementById('bmi-result-text').innerText = "⚠️ Lütfen boy ve kilo giriniz!";
        return;
    }

    let boy = parseFloat(boyVal) / 100; // cm -> metre
    let kilo = parseFloat(kiloVal);
    let bmiSonuc = (kilo / (boy * boy)).toFixed(1);
    
    document.getElementById('bmi').value = bmiSonuc;

    let durumText = "";
    
    // 👶 ÇOCUK VE ERGEN (0 - 18 Yaş)
    if (yas < 18) {
        durumText = `Hesaplanan BMI: <span style="color:#ffcc00">${bmiSonuc}</span> <br> <span style="font-size:12px; color:#00e5ff">👶 Gelişim çağındaki çocuk/gençlerde sabit BMI yerine persentil (büyüme eğrisi) tabloları esas alınır. Değer forma aktarıldı!</span>`;
    } 
    // 👵 YAŞLI (65+ Yaş)
    else if (yas >= 65) {
        let yasliDurum = "";
        if (bmiSonuc < 22) yasliDurum = "Zayıf (Riskli)";
        else if (bmiSonuc <= 27) yasliDurum = "Normal (Yaşlılık İdeal Aralığı)";
        else if (bmiSonuc <= 32) yasliDurum = "Fazla Kilolu";
        else yasliDurum = "Obezite";
        durumText = `Hesaplanan BMI: <span style="color:#ffcc00">${bmiSonuc}</span> <br> <span style="font-size:12px; color:#00e5ff">👵 Geriatrik (Yaşlılık) Değerlendirmesi: <b>${yasliDurum}</b>. Değer forma aktarıldı!</span>`;
    } 
    // 👨 GENÇ VE ORTA YAŞ (18 - 64 Yaş Standardı)
    else {
        let standartDurum = "";
        if (bmiSonuc < 18.5) standartDurum = "Zayıf";
        else if (bmiSonuc < 25) standartDurum = "Normal Kilo";
        else if (bmiSonuc < 30) standartDurum = "Fazla Kilolu";
        else standartDurum = "Obezite";
        durumText = `Hesaplanan BMI: <span style="color:#ffcc00">${bmiSonuc} (<b>${standartDurum}</b>)</span> <br> <span style="font-size:12px; color:#00e5ff">Yetişkin standartlarına göre hesaplandı ve forma aktarıldı!</span>`;
    }

    document.getElementById('bmi-result-text').innerHTML = durumText;
}

// ⚡ ANA TAHMİN VE TAKİP FONKSİYONU
function tahminYap() {
    let glucoseVal = document.getElementById('glucose').value;
    let insulinVal = document.getElementById('insulin').value;
    let ageVal = document.getElementById('age').value;

    let data = {
        glucose: glucoseVal,
        bmi: document.getElementById('bmi').value,
        age: ageVal,
        blood_pressure: document.getElementById('blood_pressure').value,
        insulin: insulinVal
    };

    fetch('/predict', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
    })
    .then(response => response.json())
    .then(res => {
        document.getElementById('risk-value').innerText = '%' + res.risk_rate;
        document.getElementById('risk-text').innerText = res.message;
        
        let noDataRow = document.getElementById('no-data-row');
        if (noDataRow) { noDataRow.remove(); }

        let yasInt = parseInt(ageVal);
        let grupEtiketi = "Yetişkin";
        if (yasInt <= 12) grupEtiketi = "👶 Çocuk";
        else if (yasInt <= 24) grupEtiketi = "🧑 Genç";
        else if (yasInt >= 65) grupEtiketi = "👵 Yaşlı";

        let riskTanim = "Normal";
        if (res.risk_rate >= 80) riskTanim = "🚨 Kritik";
        else if (res.risk_rate >= 45) riskTanim = "⚠️ Orta Risk";

        let saat = new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });

        // 📋 1. TABLOYU GÜNCELLE
        let tableBody = document.getElementById('table-body');
        let newRow = `<tr>
            <td>${saat} (${grupEtiketi})</td>
            <td>${glucoseVal} mg/dL</td>
            <td>${riskTanim}</td>
            <td>${insulinVal} uIU/mL</td>
        </tr>`;
        tableBody.innerHTML = newRow + tableBody.innerHTML;

        // 📊 2. ÇİZGİ GRAFİĞİNİ GÜNCELLE
        sekarChartGuncelle(saat, glucoseVal);

        // 🚨 SİREN VE ALARM KONTROLLERİ
        let sirenModal = document.getElementById('siren-modal');
        let yellowBox = document.getElementById('yellow-warning-icon');
        sirenModal.classList.remove('police-siren-animation');
        yellowBox.className = "hidden-warning";

        if (res.alert_action === "FULL_SCREEN_RED_SIREN") {
            sirenModal.classList.add('police-siren-animation');
            setTimeout(() => { sirenModal.classList.remove('police-siren-animation'); }, 5000);
        } else if (res.alert_action === "YELLOW_ALERT") {
            yellowBox.className = "yellow-alert-box";
        }
    });
}

function sekarChartGuncelle(zaman, deger) {
    sekerChart.data.labels.push(zaman);
    sekerChart.data.datasets[0].data.push(deger);
    sekerChart.update();
}

// 🔄 SADELEŞTİRİLMİŞ SAYFA GEÇİŞ FONKSİYONU
function sayfaDegistir(hedef) {
    document.querySelectorAll('.nav-item').forEach(item => item.classList.remove('active'));
    document.getElementById('section-girisler').classList.add('hidden');
    document.getElementById('section-risk').classList.add('hidden');
    document.getElementById('section-grafikler').classList.add('hidden');

    if (hedef === 'panel') {
        document.getElementById('btn-panel').classList.add('active');
        document.getElementById('section-girisler').classList.remove('hidden');
        document.getElementById('section-risk').classList.remove('hidden');
        document.getElementById('section-grafikler').classList.remove('hidden');
    } else if (hedef === 'girisler') {
        document.getElementById('btn-girisler').classList.add('active');
        document.getElementById('section-girisler').classList.remove('hidden');
    } else if (hedef === 'grafikler') {
        document.getElementById('btn-grafikler').classList.add('active');
        document.getElementById('section-grafikler').classList.remove('hidden');
    }
}