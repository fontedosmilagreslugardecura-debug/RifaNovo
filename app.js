
 import { createClient } from 'https://esm.sh/@supabase/supabase-js';
  // ===== CONFIGURAÇÃO DO SUPABASE =====
  const supabaseUrl = 'https://kksvzlnkdtxdjhdkcvnj.supabase.co';
  //const supabaseKey = process.env.SUPABASE_KEY
  const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imtrc3Z6bG5rZHR4ZGpoZGtjdm5qIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjE5OTk3MjQsImV4cCI6MjA3NzU3NTcyNH0.BRtsIA6B9f5nr0EPMqVrH5q4rdipRAjzsm9SVzXJQ1U';
  //const { data, error } = await supabase.auth.signInAnonymously()
  const supabase = createClient(supabaseUrl, supabaseKey);
  const totalNumbers = 200;

async function carregarNumerosPreenchidos() {
  const { data, error } = await supabase
    .from('Comprados')
    .select('numero');

  if (error) {
    console.error('Erro ao carregar dados:', error);
    return;
  }

  // Cria um Set com os números preenchidos
  const preenchidos = new Set(data.map(item => item.numero));

  // Atualiza a interface
  atualizarInterface(preenchidos);
}

  // ===== FUNÇÃO: Carregar dados da rifa =====
  async function loadData() {
    const { data, error } = await supabase
      .from('Comprados')
      .select('*');
    if (error) {
      console.error('Erro ao salvar:', JSON.stringify(error, null, 2));
      alert(`Erro ao salvar: ${error.message || JSON.stringify(error)}`);
      return {};
    }

    const result = {};
    for (const row of data) {
      result[row.numero] = { nome: row.nome, contato: row.contato };
    }
    return result;
  }

  // ===== FUNÇÃO: Salvar novo comprador =====
 // ===== FUNÇÃO: Salvar novo comprador =====
async function saveData(numero, nome, contato) {
  const { data, error } = await supabase
    .from('Comprados')
    .insert([
      {
        Numero: numero,
        Nome: nome,
        Contato: contato,
       // Data_insercao: new Date().toISOString() // opcional, se não for automático
      }
    ]);

  if (error) {
    console.error('Erro ao salvar:', error);
    alert(`Erro ao salvar no banco de dados: ${error.message}`);
  } else {
    alert(`Número ${numero} reservado com sucesso!`);
  }
}


  // ===== CONSTRUÇÃO DA TABELA =====
  async function buildBoard() {
    const board = document.getElementById('board');
    board.innerHTML = '';
    const savedData = await loadData();
    const numbersPerRow = 10;
    let row;

    for (let i = 1; i <= totalNumbers; i++) {
      if ((i - 1) % numbersPerRow === 0) {
        const dezenaIndex = Math.floor((i - 1) / numbersPerRow) + 1;
        const title = document.createElement('div');
        //title.classList.add('dezena-title');
       // title.textContent = `Dezena ${dezenaIndex}`;
        board.appendChild(title);

        row = document.createElement('div');
        row.classList.add('row');
        board.appendChild(row);
      }

      const cell = document.createElement('div');
      cell.classList.add('cell', savedData[i] ? 'sold' : 'livre');

      const numDiv = document.createElement('div');
      numDiv.className = 'num';
      numDiv.textContent = i;

      const metaDiv = document.createElement('div');
      metaDiv.className = 'meta';
      metaDiv.textContent = savedData[i] ? savedData[i].nome : 'Disponível';

      cell.appendChild(numDiv);
      cell.appendChild(metaDiv);

      cell.addEventListener('click', async () => {
        if (savedData[i]) {
          alert(`Número ${i} já reservado por ${savedData[i].nome}`);
          return;
        }
        const nome = prompt(`Digite o nome para o número ${i}:`);
        if (!nome) return;
        const contato = prompt(`Digite o contato de ${nome}:`);
        if (!contato) return;

        await saveData(i, nome.trim(), contato.trim());
        buildBoard();
      });

      row.appendChild(cell);
    }
  }

  // ===== EXPORTAR EXCEL =====
  async function exportToExcel() {
    const data = await loadData();
    const rows = [['Número', 'Nome', 'Contato']];
    for (const n in data) {
      rows.push([n, data[n].nome, data[n].contato]);
    }
    const ws = XLSX.utils.aoa_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Rifa');
    XLSX.writeFile(wb, 'rifa_cama.xlsx');
  }

  // ===== SORTEIO =====
  async function runDraw() {
    const data = await loadData();
    const soldNums = Object.keys(data);
    if (soldNums.length === 0) {
      alert('Nenhum número vendido ainda.');
      return;
    }
    const idx = Math.floor(Math.random() * soldNums.length);
    const chosenNum = soldNums[idx];
    const winner = data[chosenNum];
    const result = {
      number: parseInt(chosenNum, 10),
      name: winner.nome,
      contact: winner.contato,
      timestamp: new Date().toLocaleString()
    };
    showWinner(result);
  }

  function showWinner(result) {
    const box = document.getElementById('winner');
    const info = document.getElementById('winnerInfo');
    info.innerHTML = `
      <div><strong>Número sorteado:</strong> ${result.number}</div>
      <div><strong>Nome:</strong> ${result.name}</div>
      <div><strong>Contato:</strong> ${result.contact}</div>
      <div><small>${result.timestamp}</small></div>
    `;
    box.style.display = 'block';
  }

  // ===== EVENTOS =====
  document.getElementById('exportBtn').addEventListener('click', exportToExcel);
  document.getElementById('runDraw').addEventListener('click', runDraw);

  // ===== INICIALIZA =====
  window.addEventListener('load', buildBoard);