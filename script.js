const inputCidade = document.getElementById('input-cidade');
const btnBuscar = document.getElementById('btn-buscar');
const resultadoClima = document.getElementById('resultado-clima');

// ==========================================
const apiKey = '6fb73d627a488bce6cf4d8a67a14fe3b'; // <-- COLE SUA CHAVE!
// ==========================================

// --- LÓGICA DO MENU ---
const linksNavegacao = document.querySelectorAll('#menu-navegacao a');
linksNavegacao.forEach(link => {
    link.addEventListener('click', (e) => {
        e.preventDefault(); // Evita a página pular pro topo
        // Remove a classe active de todos e bota só no clicado
        linksNavegacao.forEach(l => l.classList.remove('active'));
        e.target.classList.add('active');
        
        if(e.target.innerText === 'RADAR') {
            alert('Aviso: O Radar ao vivo é um recurso da API Premium.');
        }
    });
});

// --- LÓGICA DE BUSCA ---
btnBuscar.addEventListener('click', () => {
    const cidade = inputCidade.value.trim(); 
    if (cidade === '') return;
    buscarClima(cidade);
});

inputCidade.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') btnBuscar.click();
});

async function buscarClima(cidade) {
    resultadoClima.innerHTML = '<div class="placeholder-text">Sincronizando satélites...</div>';

    try {
        // 1. Busca o clima atual
        const urlAtual = `https://api.openweathermap.org/data/2.5/weather?q=${cidade}&appid=${apiKey}&units=metric&lang=pt_br`;
        const resAtual = await fetch(urlAtual);
        const dadosAtual = await resAtual.json(); 

        if (dadosAtual.cod === '404') {
            resultadoClima.innerHTML = '<div class="placeholder-text" style="color: red;">Cidade não encontrada.</div>';
            return;
        }

        // 2. Busca a previsão (5 dias / 3 horas)
        const urlPrevisao = `https://api.openweathermap.org/data/2.5/forecast?q=${cidade}&appid=${apiKey}&units=metric&lang=pt_br`;
        const resPrevisao = await fetch(urlPrevisao);
        const dadosPrevisao = await resPrevisao.json();

        // --- ATUALIZA PAINEL PRINCIPAL ---
        const temp = Math.round(dadosAtual.main.temp);
        const sensacao = Math.round(dadosAtual.main.feels_like);
        const umidade = dadosAtual.main.humidity;
        const descricao = dadosAtual.weather[0].description;
        const icone = dadosAtual.weather[0].icon;
        const dataAtual = new Date().toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' });

        resultadoClima.innerHTML = `
            <img src="https://openweathermap.org/img/wn/${icone}@4x.png" alt="Clima">
            <div>
                <h2>${dadosAtual.name}, ${dadosAtual.sys.country}</h2>
                <h1>${temp}°C, <span style="font-size: 1.5rem; text-transform: capitalize;">${descricao}</span></h1>
                <p>${dataAtual}</p>
                <p style="margin-top: 5px;">Sensação Térmica: ${sensacao}°C • Umidade: ${umidade}%</p>
            </div>
        `;

        // --- ATUALIZA PREVISÃO POR HORA (Carrossel Real) ---
        const containerHoras = document.querySelector('.hourly-forecast');
        containerHoras.innerHTML = ''; // Limpa os dados falsos

        // Pega os primeiros 10 itens da previsão (equivale às próximas 30 horas)
        const proximasHoras = dadosPrevisao.list.slice(0, 10);
        
        proximasHoras.forEach(item => {
            // Pega só a hora (ex: 15:00:00 -> 15h)
            const horaStr = item.dt_txt.split(' ')[1].substring(0, 5); 
            const tempHora = Math.round(item.main.temp);
            const iconeHora = item.weather[0].icon;

            containerHoras.innerHTML += `
                <div class="hour-item">
                    <span>${horaStr}</span>
                    <img src="https://openweathermap.org/img/wn/${iconeHora}.png" width="40" alt="icone">
                    <span>${tempHora}°</span>
                </div>
            `;
        });

    } catch (erro) {
        resultadoClima.innerHTML = '<div class="placeholder-text" style="color: red;">Erro ao buscar dados.</div>';
        console.error(erro);
    }
}