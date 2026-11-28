import { createInitialSeedData } from './seedData.js';

const STORAGE_KEY = 'mesaplus_mock_db_v1';

function loadDb() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      return JSON.parse(raw);
    }
  } catch (err) {
    console.warn('[MesaPlus Mock] Falha ao ler localStorage, recriando seed:', err);
  }
  const initial = createInitialSeedData();
  saveDb(initial);
  return initial;
}

function saveDb(db) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
  } catch (err) {
    console.warn('[MesaPlus Mock] Falha ao salvar no localStorage:', err);
  }
}

export function resetDb() {
  const initial = createInitialSeedData();
  saveDb(initial);
  return initial;
}

if (typeof window !== 'undefined') {
  window.resetMesaPlusMock = () => {
    resetDb();
    console.info('[MesaPlus Mock] Banco de dados restaurado para o estado inicial!');
    window.location.reload();
  };
}

function resolveImageUrl(db, url) {
  if (!url) return url;
  return db.uploadedImages?.[url] || url;
}

function nextId(list, key = 'id') {
  if (!Array.isArray(list) || list.length === 0) return 1;
  return Math.max(...list.map((item) => Number(item[key]) || 0)) + 1;
}

function hydrateAlimentoLista(db, alimento) {
  const empresa = db.empresas.find((e) => e.id === Number(alimento.id_empresa)) || {
    id: alimento.id_empresa,
    nome: 'Empresa Parceira',
    foto: '',
  };
  const tipoPesoObj = db.tiposPeso.find((t) => t.id === Number(alimento.id_tipo_peso)) || {
    id: 1,
    tipo: 'un',
  };
  const categoriasObjs = (alimento.categoriaIds || [])
    .map((cid) => db.categorias.find((c) => c.id === Number(cid)))
    .filter(Boolean);

  const fotoEmpresa = resolveImageUrl(db, empresa.foto);

  return {
    id: alimento.id,
    id_alimento: alimento.id,
    nome: alimento.nome,
    nome_alimento: alimento.nome,
    quantidade: alimento.quantidade,
    peso: alimento.peso,
    id_tipo_peso: alimento.id_tipo_peso,
    tipo_peso_nome: tipoPesoObj.tipo,
    data_de_validade: alimento.data_de_validade,
    descricao: alimento.descricao,
    imagem: resolveImageUrl(db, alimento.imagem),
    id_empresa: empresa.id,
    empresa: {
      id: empresa.id,
      nome: empresa.nome,
      foto: fotoEmpresa,
      logo_url: fotoEmpresa,
    },
    categorias: categoriasObjs,
    tipoPeso: [tipoPesoObj],
  };
}

function hydrateAlimentoFiltro(db, alimento) {
  const full = hydrateAlimentoLista(db, alimento);
  return {
    id: full.id,
    id_alimento: full.id,
    nome: full.nome,
    nome_alimento: full.nome,
    quantidade: full.quantidade,
    peso: full.peso,
    id_tipo_peso: full.id_tipo_peso,
    tipo: full.tipo_peso_nome,
    data_de_validade: full.data_de_validade,
    descricao: full.descricao,
    imagem: full.imagem,
    id_empresa: full.id_empresa,
    nome_empresa: full.empresa.nome,
    foto_empresa: full.empresa.foto,
    empresa: full.empresa,
    nome_categoria: full.categorias[0]?.nome || 'Geral',
  };
}

export const mockDb = {
  saveUploadedImage(cleanUrl, dataUrl) {
    const db = loadDb();
    db.uploadedImages = db.uploadedImages || {};
    db.uploadedImages[cleanUrl] = dataUrl;
    saveDb(db);
  },

  login({ email, senha, tipo }) {
    const db = loadDb();
    const emailNorm = String(email || '').trim().toLowerCase();
    const mapTabela = {
      pessoa: db.usuarios,
      empresa: db.empresas,
      ong: db.ongs,
    };
    const lista = mapTabela[tipo];
    if (!lista) return null;

    const found = lista.find(
      (u) => u.email.toLowerCase() === emailNorm && u.senha === senha
    );
    if (!found) return null;

    return {
      ...found,
      foto: resolveImageUrl(db, found.foto),
    };
  },

  createUsuario(payload) {
    const db = loadDb();
    const emailNorm = payload.email.trim().toLowerCase();
    if (db.usuarios.some((u) => u.email.toLowerCase() === emailNorm)) {
      return { error: 'Este email já está cadastrado.' };
    }
    const novo = {
      id: nextId(db.usuarios),
      nome: payload.nome,
      email: payload.email.trim(),
      senha: payload.senha,
      cpf: payload.cpf,
      telefone: payload.telefone,
      foto: null,
    };
    db.usuarios.push(novo);
    saveDb(db);
    return { data: novo };
  },

  createEmpresa(payload) {
    const db = loadDb();
    const emailNorm = payload.email.trim().toLowerCase();
    if (db.empresas.some((e) => e.email.toLowerCase() === emailNorm)) {
      return { error: 'Este email já está cadastrado.' };
    }
    const nova = {
      id: nextId(db.empresas),
      nome: payload.nome,
      email: payload.email.trim(),
      senha: payload.senha,
      telefone: payload.telefone,
      cnpj_mei: payload.cnpj_mei,
      endereco: payload.endereco,
      foto: null,
    };
    db.empresas.push(nova);
    saveDb(db);
    return { data: nova };
  },

  createOng(payload) {
    const db = loadDb();
    const emailNorm = payload.email.trim().toLowerCase();
    if (db.ongs.some((o) => o.email.toLowerCase() === emailNorm)) {
      return { error: 'Este email já está cadastrado.' };
    }
    const nova = {
      id: nextId(db.ongs),
      nome: payload.nome,
      email: payload.email.trim(),
      senha: payload.senha,
      telefone: payload.telefone,
      foto: null,
    };
    db.ongs.push(nova);
    saveDb(db);
    return { data: nova };
  },

  findAccountByEmailAndTipo(email, tipo) {
    const db = loadDb();
    const mapTabela = { pessoa: db.usuarios, empresa: db.empresas, ong: db.ongs };
    const lista = mapTabela[tipo] || [];
    return lista.find((u) => u.email.toLowerCase() === String(email).trim().toLowerCase()) || null;
  },

  updatePassword({ email, id, tipo, senha }) {
    const db = loadDb();
    const mapTabela = { pessoa: db.usuarios, empresa: db.empresas, ong: db.ongs };
    const lista = mapTabela[tipo];
    if (!lista) return false;

    const target = lista.find(
      (u) =>
        (id && Number(u.id) === Number(id)) ||
        (email && u.email.toLowerCase() === String(email).trim().toLowerCase())
    );
    if (!target) return false;

    target.senha = senha;
    saveDb(db);
    return true;
  },

  getEmpresas() {
    const db = loadDb();
    return db.empresas.map((e) => ({
      ...e,
      foto: resolveImageUrl(db, e.foto),
    }));
  },

  getEmpresaById(id) {
    const db = loadDb();
    const emp = db.empresas.find((e) => e.id === Number(id));
    if (!emp) return null;
    return {
      ...emp,
      foto: resolveImageUrl(db, emp.foto),
    };
  },

  updateEmpresa(id, payload) {
    const db = loadDb();
    const idx = db.empresas.findIndex((e) => e.id === Number(id));
    if (idx === -1) return null;

    db.empresas[idx] = {
      ...db.empresas[idx],
      nome: payload.nome ?? db.empresas[idx].nome,
      email: payload.email ?? db.empresas[idx].email,
      telefone: payload.telefone ?? db.empresas[idx].telefone,
      endereco: payload.endereco ?? db.empresas[idx].endereco,
      foto: payload.foto !== undefined ? payload.foto : db.empresas[idx].foto,
      ...(payload.senha ? { senha: payload.senha } : {}),
    };
    saveDb(db);
    return this.getEmpresaById(id);
  },

  getUsuarioById(id) {
    const db = loadDb();
    const u = db.usuarios.find((item) => item.id === Number(id));
    if (!u) return null;
    return { ...u, foto: resolveImageUrl(db, u.foto) };
  },

  updateUsuario(id, payload) {
    const db = loadDb();
    const idx = db.usuarios.findIndex((item) => item.id === Number(id));
    if (idx === -1) return null;

    db.usuarios[idx] = {
      ...db.usuarios[idx],
      nome: payload.nome ?? db.usuarios[idx].nome,
      email: payload.email ?? db.usuarios[idx].email,
      telefone: payload.telefone ?? db.usuarios[idx].telefone,
      foto: payload.foto !== undefined ? payload.foto : db.usuarios[idx].foto,
      ...(payload.senha ? { senha: payload.senha } : {}),
    };
    saveDb(db);
    return this.getUsuarioById(id);
  },

  getOngById(id) {
    const db = loadDb();
    const o = db.ongs.find((item) => item.id === Number(id));
    if (!o) return null;
    return { ...o, foto: resolveImageUrl(db, o.foto) };
  },

  updateOng(id, payload) {
    const db = loadDb();
    const idx = db.ongs.findIndex((item) => item.id === Number(id));
    if (idx === -1) return null;

    db.ongs[idx] = {
      ...db.ongs[idx],
      nome: payload.nome ?? db.ongs[idx].nome,
      email: payload.email ?? db.ongs[idx].email,
      telefone: payload.telefone ?? db.ongs[idx].telefone,
      foto: payload.foto !== undefined ? payload.foto : db.ongs[idx].foto,
      ...(payload.senha ? { senha: payload.senha } : {}),
    };
    saveDb(db);
    return this.getOngById(id);
  },

  getCategorias() {
    return loadDb().categorias;
  },

  getTiposPeso() {
    return loadDb().tiposPeso;
  },

  getAlimentos() {
    const db = loadDb();
    return db.alimentos
      .filter((a) => Number(a.quantidade) > 0)
      .map((a) => hydrateAlimentoLista(db, a));
  },

  getAlimentoById(id) {
    const db = loadDb();
    const found = db.alimentos.find((a) => a.id === Number(id));
    if (!found) return null;
    return hydrateAlimentoLista(db, found);
  },

  getAlimentosByEmpresa(idEmpresa) {
    const db = loadDb();
    return db.alimentos
      .filter((a) => Number(a.id_empresa) === Number(idEmpresa))
      .map((a) => hydrateAlimentoFiltro(db, a));
  },

  getAlimentosByCategoria(idCategoria) {
    const db = loadDb();
    return db.alimentos
      .filter(
        (a) =>
          Number(a.quantidade) > 0 &&
          Array.isArray(a.categoriaIds) &&
          a.categoriaIds.includes(Number(idCategoria))
      )
      .map((a) => hydrateAlimentoFiltro(db, a));
  },

  getAlimentosByData(dataDdMmYyyy) {
    const db = loadDb();
    const [dia, mes, ano] = String(dataDdMmYyyy).split('-');
    const dataIso = ano && mes && dia ? `${ano}-${mes}-${dia}` : dataDdMmYyyy;

    const exatos = db.alimentos.filter(
      (a) => Number(a.quantidade) > 0 && a.data_de_validade === dataIso
    );
    const lista =
      exatos.length > 0
        ? exatos
        : db.alimentos.filter(
            (a) => Number(a.quantidade) > 0 && a.data_de_validade <= dataIso
          );

    return lista.map((a) => hydrateAlimentoFiltro(db, a));
  },

  createAlimento(payload) {
    const db = loadDb();
    const categoriaIds = Array.isArray(payload.categorias)
      ? payload.categorias.map((c) => Number(typeof c === 'object' ? c.id : c))
      : [];

    const novo = {
      id: nextId(db.alimentos),
      nome: payload.nome,
      quantidade: Number(payload.quantidade),
      peso: Number(payload.peso),
      id_tipo_peso: Number(payload.id_tipo_peso),
      data_de_validade: payload.data_de_validade,
      descricao: payload.descricao,
      imagem: payload.imagem,
      id_empresa: Number(payload.id_empresa),
      categoriaIds,
    };
    db.alimentos.unshift(novo);
    saveDb(db);
    return hydrateAlimentoLista(db, novo);
  },

  updateAlimento(id, payload) {
    const db = loadDb();
    const idx = db.alimentos.findIndex((a) => a.id === Number(id));
    if (idx === -1) return null;

    db.alimentos[idx] = {
      ...db.alimentos[idx],
      nome: payload.nome ?? db.alimentos[idx].nome,
      quantidade:
        payload.quantidade !== undefined
          ? Number(payload.quantidade)
          : db.alimentos[idx].quantidade,
      peso:
        payload.peso !== undefined ? Number(payload.peso) : db.alimentos[idx].peso,
      id_tipo_peso:
        payload.id_tipo_peso !== undefined
          ? Number(payload.id_tipo_peso)
          : db.alimentos[idx].id_tipo_peso,
      data_de_validade:
        payload.data_de_validade ?? db.alimentos[idx].data_de_validade,
      descricao: payload.descricao ?? db.alimentos[idx].descricao,
      imagem: payload.imagem ?? db.alimentos[idx].imagem,
    };
    saveDb(db);
    return hydrateAlimentoLista(db, db.alimentos[idx]);
  },

  deleteAlimento(id) {
    const db = loadDb();
    const antes = db.alimentos.length;
    db.alimentos = db.alimentos.filter((a) => a.id !== Number(id));
    db.pedidos = db.pedidos.filter((p) => p.id_alimento !== Number(id));
    saveDb(db);
    return db.alimentos.length < antes;
  },

  createPedido({ id_usuario = null, id_ong = null, id_alimento, quantidade }) {
    const db = loadDb();
    const alimento = db.alimentos.find((a) => a.id === Number(id_alimento));
    if (!alimento) return { error: 'Alimento não encontrado.' };

    const qtd = Number(quantidade) || 1;
    if (alimento.quantidade < qtd) {
      return { error: 'Quantidade indisponível em estoque.' };
    }

    alimento.quantidade -= qtd;

    const existente = db.pedidos.find(
      (p) =>
        p.id_alimento === Number(id_alimento) &&
        ((id_usuario && Number(p.id_usuario) === Number(id_usuario)) ||
          (id_ong && Number(p.id_ong) === Number(id_ong)))
    );

    if (existente) {
      existente.quantidade += qtd;
    } else {
      db.pedidos.push({
        id_pedido: nextId(db.pedidos, 'id_pedido'),
        id_usuario: id_usuario ? Number(id_usuario) : null,
        id_ong: id_ong ? Number(id_ong) : null,
        id_alimento: Number(id_alimento),
        quantidade: qtd,
      });
    }

    saveDb(db);
    return { ok: true };
  },

  getPedidos({ id_usuario, id_ong }) {
    const db = loadDb();
    const filtrados = db.pedidos.filter((p) => {
      if (id_usuario) return Number(p.id_usuario) === Number(id_usuario);
      if (id_ong) return Number(p.id_ong) === Number(id_ong);
      return false;
    });

    return filtrados
      .map((p) => {
        const alimento = db.alimentos.find((a) => a.id === Number(p.id_alimento));
        if (!alimento) return null;
        const full = hydrateAlimentoLista(db, alimento);
        return {
          id_pedido: p.id_pedido,
          id_alimento: full.id,
          nome: full.nome,
          nome_alimento: full.nome,
          imagem: full.imagem,
          data_de_validade: full.data_de_validade,
          quantidade: p.quantidade,
          quantidade_pedido: p.quantidade,
          empresa: full.empresa,
          nome_empresa: full.empresa.nome,
          foto_empresa: full.empresa.foto,
        };
      })
      .filter(Boolean);
  },

  deletePedido(idPedido) {
    const db = loadDb();
    const idx = db.pedidos.findIndex((p) => p.id_pedido === Number(idPedido));
    if (idx === -1) return false;

    const pedido = db.pedidos[idx];
    const alimento = db.alimentos.find((a) => a.id === Number(pedido.id_alimento));
    if (alimento) {
      alimento.quantidade += Number(pedido.quantidade) || 0;
    }

    db.pedidos.splice(idx, 1);
    saveDb(db);
    return true;
  },

  createFavorito({ id_usuario = null, id_ong = null, id_empresa }) {
    const db = loadDb();
    const jaExiste = db.favoritos.find(
      (f) =>
        Number(f.id_empresa) === Number(id_empresa) &&
        ((id_usuario && Number(f.id_usuario) === Number(id_usuario)) ||
          (id_ong && Number(f.id_ong) === Number(id_ong)))
    );

    if (jaExiste) return jaExiste;

    const novo = {
      id_favorito: nextId(db.favoritos, 'id_favorito'),
      id_usuario: id_usuario ? Number(id_usuario) : null,
      id_ong: id_ong ? Number(id_ong) : null,
      id_empresa: Number(id_empresa),
    };
    db.favoritos.push(novo);
    saveDb(db);
    return novo;
  },

  getFavoritos({ id_usuario, id_ong }) {
    const db = loadDb();
    const filtrados = db.favoritos.filter((f) => {
      if (id_usuario) return Number(f.id_usuario) === Number(id_usuario);
      if (id_ong) return Number(f.id_ong) === Number(id_ong);
      return false;
    });

    return filtrados
      .map((f) => {
        const emp = this.getEmpresaById(f.id_empresa);
        if (!emp) return null;
        return {
          id_favorito: f.id_favorito,
          id_empresa: emp.id,
          id: emp.id,
          nome: emp.nome,
          nome_empresa: emp.nome,
          email: emp.email,
          telefone: emp.telefone,
          foto: emp.foto,
          foto_empresa: emp.foto,
          cnpj_mei: emp.cnpj_mei,
          endereco: emp.endereco,
        };
      })
      .filter(Boolean);
  },

  deleteFavorito(idFavorito) {
    const db = loadDb();
    const antes = db.favoritos.length;
    db.favoritos = db.favoritos.filter((f) => f.id_favorito !== Number(idFavorito));
    saveDb(db);
    return db.favoritos.length < antes;
  },
};