import axios from 'axios';
import { mockDb } from './mockDb.js';

const API_PREFIX = '/v1/mesa-plus';
const AZURE_HOST = 'blob.core.windows.net';

const delay = (ms = 200) => new Promise((resolve) => setTimeout(resolve, ms));

function fileToDataUrl(fileOrBlob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error('Falha ao ler arquivo local.'));
    reader.readAsDataURL(fileOrBlob);
  });
}

function parseJsonBody(body) {
  if (!body) return {};
  if (typeof body === 'string') {
    try {
      return JSON.parse(body);
    } catch {
      return {};
    }
  }
  return body;
}

async function routeRequest(method, rawUrl, rawBody) {
  await delay(180);

  const urlObj = new URL(rawUrl, window.location.origin);
  const fullPath = urlObj.pathname;
  const idx = fullPath.indexOf(API_PREFIX);
  const subPath = idx >= 0 ? fullPath.slice(idx + API_PREFIX.length) : fullPath;
  const route = subPath.length > 1 ? subPath.replace(/\/+$/, '') : subPath;
  const upperMethod = String(method || 'GET').toUpperCase();
  const body = parseJsonBody(rawBody);
  const params = urlObj.searchParams;

  // --- AUTENTICAÇÃO E CADASTROS ---
  if (upperMethod === 'POST' && route === '/login') {
    const usuario = mockDb.login(body);
    if (!usuario) {
      return {
        status: 401,
        data: { status: false, status_code: 401, message: 'Email ou senha ou tipo incorretos.' },
      };
    }
    return {
      status: 200,
      data: { status: true, status_code: 200, usuario },
    };
  }

  if (upperMethod === 'POST' && route === '/usuario') {
    const res = mockDb.createUsuario(body);
    if (res.error) return { status: 400, data: { status: false, message: res.error } };
    return { status: 201, data: { status: true, status_code: 201, message: 'Usuário cadastrado com sucesso!' } };
  }

  if (upperMethod === 'POST' && route === '/empresa') {
    const res = mockDb.createEmpresa(body);
    if (res.error) return { status: 400, data: { status: false, message: res.error } };
    return { status: 201, data: { status: true, status_code: 201, message: 'Empresa cadastrada com sucesso!' } };
  }

  if (upperMethod === 'POST' && route === '/ong') {
    const res = mockDb.createOng(body);
    if (res.error) return { status: 400, data: { status: false, message: res.error } };
    return { status: 201, data: { status: true, status_code: 201, message: 'ONG cadastrada com sucesso!' } };
  }

  // --- RECUPERAÇÃO DE SENHA ---
  if (upperMethod === 'POST' && route === '/enviar-codigo') {
    const conta = mockDb.findAccountByEmailAndTipo(body.email, body.tipo);
    if (!conta) {
      return { status: 404, data: { status: false, message: 'Email não encontrado para este tipo de conta.' } };
    }
    return {
      status: 200,
      data: { status: true, message: 'Código enviado! (Modo Demo: utilize 123456)' },
    };
  }

  if (upperMethod === 'POST' && route === '/codigo-recuperacao') {
    if (!/^\d{6}$/.test(String(body.codigo || '').trim())) {
      return { status: 400, data: { status: false, message: 'Código inválido. Insira 6 dígitos (ex: 123456).' } };
    }
    return { status: 200, data: { status: true, message: 'Código validado com sucesso.' } };
  }

  if (upperMethod === 'PUT' && route === '/apagar-codigo') {
    return { status: 200, data: { status: true, message: 'Código removido.' } };
  }

  if (upperMethod === 'PUT' && route === '/nova-senha') {
    const ok = mockDb.updatePassword(body);
    if (!ok) {
      return { status: 404, data: { status: false, message: 'Usuário não encontrado.' } };
    }
    return { status: 200, data: { status: true, message: 'Senha atualizada com sucesso!' } };
  }

  // --- EMPRESAS ---
  if (upperMethod === 'GET' && route === '/empresa') {
    return {
      status: 200,
      data: { status: true, status_code: 200, empresas: mockDb.getEmpresas() },
    };
  }

  const empresaIdMatch = route.match(/^\/empresa\/(\d+)$/);
  if (empresaIdMatch) {
    const id = empresaIdMatch[1];
    if (upperMethod === 'GET') {
      const empresa = mockDb.getEmpresaById(id);
      if (!empresa) return { status: 404, data: { status: false, message: 'Empresa não encontrada.' } };
      return { status: 200, data: { status: true, status_code: 200, empresa } };
    }
    if (upperMethod === 'PUT') {
      const empresa = mockDb.updateEmpresa(id, body);
      if (!empresa) return { status: 404, data: { status: false, message: 'Empresa não encontrada.' } };
      return { status: 200, data: { status: true, status_code: 200, empresa } };
    }
  }

  // --- USUÁRIO E ONG (PERFIL) ---
  const usuarioIdMatch = route.match(/^\/usuario\/(\d+)$/);
  if (usuarioIdMatch) {
    const id = usuarioIdMatch[1];
    if (upperMethod === 'GET') {
      const usuario = mockDb.getUsuarioById(id);
      if (!usuario) return { status: 404, data: { status: false, message: 'Usuário não encontrado.' } };
      return { status: 200, data: { status: true, status_code: 200, usuario } };
    }
    if (upperMethod === 'PUT') {
      const usuario = mockDb.updateUsuario(id, body);
      if (!usuario) return { status: 404, data: { status: false, message: 'Usuário não encontrado.' } };
      return { status: 200, data: { status: true, status_code: 200, usuario } };
    }
  }

  const ongIdMatch = route.match(/^\/ong\/(\d+)$/);
  if (ongIdMatch) {
    const id = ongIdMatch[1];
    if (upperMethod === 'GET') {
      const ong = mockDb.getOngById(id);
      if (!ong) return { status: 404, data: { status: false, message: 'ONG não encontrada.' } };
      return { status: 200, data: { status: true, status_code: 200, ong } };
    }
    if (upperMethod === 'PUT') {
      const ong = mockDb.updateOng(id, body);
      if (!ong) return { status: 404, data: { status: false, message: 'ONG não encontrada.' } };
      return { status: 200, data: { status: true, status_code: 200, ong } };
    }
  }

  // --- CATEGORIAS E TIPOS DE PESO ---
  if (upperMethod === 'GET' && route === '/categoria') {
    return {
      status: 200,
      data: { status: true, status_code: 200, categorias: mockDb.getCategorias() },
    };
  }

  if (upperMethod === 'GET' && route === '/tipoPeso') {
    return {
      status: 200,
      data: { status: true, status_code: 200, tipos: mockDb.getTiposPeso() },
    };
  }

  // --- ALIMENTOS E FILTROS ---
  if (route === '/alimentos') {
    if (upperMethod === 'GET') {
      return {
        status: 200,
        data: { status: true, status_code: 200, alimentos: mockDb.getAlimentos() },
      };
    }
    if (upperMethod === 'POST') {
      const criado = mockDb.createAlimento(body);
      return {
        status: 200,
        data: { status: true, status_code: 200, message: 'Alimento cadastrado com sucesso!', alimento: criado },
      };
    }
  }

  const alimentoIdMatch = route.match(/^\/alimento\/(\d+)$/);
  if (alimentoIdMatch) {
    const id = alimentoIdMatch[1];
    if (upperMethod === 'GET') {
      const alimento = mockDb.getAlimentoById(id);
      if (!alimento) {
        return { status: 404, data: { status: false, status_code: 404, message: 'Alimento não encontrado.' } };
      }
      return {
        status: 200,
        data: { status: true, status_code: 200, alimento: [alimento] },
      };
    }
    if (upperMethod === 'PUT') {
      const atualizado = mockDb.updateAlimento(id, body);
      if (!atualizado) return { status: 404, data: { status: false, message: 'Alimento não encontrado.' } };
      return { status: 200, data: { status: true, status_code: 200, alimento: atualizado } };
    }
    if (upperMethod === 'DELETE') {
      mockDb.deleteAlimento(id);
      return { status: 200, data: { status: true, status_code: 200, message: 'Alimento excluído.' } };
    }
  }

  const empresaAlimentoMatch = route.match(/^\/empresaAlimento\/(\d+)$/);
  if (upperMethod === 'GET' && empresaAlimentoMatch) {
    return {
      status: 200,
      data: { status: true, status_code: 200, resultFiltro: mockDb.getAlimentosByEmpresa(empresaAlimentoMatch[1]) },
    };
  }

  const filtroCatMatch = route.match(/^\/filtroCat\/(\d+)$/);
  if (upperMethod === 'GET' && filtroCatMatch) {
    return {
      status: 200,
      data: { status: true, status_code: 200, resultFiltro: mockDb.getAlimentosByCategoria(filtroCatMatch[1]) },
    };
  }

  if (upperMethod === 'GET' && route === '/filtroData') {
    const dataParam = params.get('data') || '';
    return {
      status: 200,
      data: { status: true, status_code: 200, resultFiltro: mockDb.getAlimentosByData(dataParam) },
    };
  }

  // --- PEDIDOS (MEUS ALIMENTOS) ---
  if (upperMethod === 'POST' && route === '/pedidoUsuario') {
    const res = mockDb.createPedido(body);
    if (res.error) return { status: 400, data: { status: false, status_code: 400, message: res.error } };
    return { status: 201, data: { status: true, status_code: 201, message: 'Alimento reservado com sucesso!' } };
  }

  if (upperMethod === 'GET' && route === '/pedido') {
    const result = mockDb.getPedidos({
      id_usuario: params.get('id_usuario'),
      id_ong: params.get('id_ong'),
    });
    return { status: 200, data: { status: true, status_code: 200, result } };
  }

  const pedidoIdMatch = route.match(/^\/pedido\/(\d+)$/);
  if (upperMethod === 'DELETE' && pedidoIdMatch) {
    mockDb.deletePedido(pedidoIdMatch[1]);
    return { status: 200, data: { status: true, status_code: 200, message: 'Pedido removido.' } };
  }

  // --- FAVORITOS ---
  if (upperMethod === 'POST' && route === '/favoritoUser') {
    const fav = mockDb.createFavorito(body);
    return { status: 201, data: { status: true, status_code: 201, favorito: fav } };
  }

  if (upperMethod === 'GET' && route === '/favorito') {
    const result = mockDb.getFavoritos({
      id_usuario: params.get('id_usuario'),
      id_ong: params.get('id_ong'),
    });
    return { status: 200, data: { status: true, status_code: 200, result } };
  }

  const favoritoIdMatch = route.match(/^\/favorito\/(\d+)$/);
  if (upperMethod === 'DELETE' && favoritoIdMatch) {
    mockDb.deleteFavorito(favoritoIdMatch[1]);
    return { status: 200, data: { status: true, status_code: 200, message: 'Favorito removido.' } };
  }

  console.warn(`[MesaPlus Mock] Rota não mapeada: ${upperMethod} ${rawUrl}`);
  return { status: 404, data: { status: false, message: `Rota mock não encontrada: ${route}` } };
}

let isInstalled = false;

export function setupMockServer() {
  if (isInstalled) return;
  isInstalled = true;

  // 1. Interceptar window.fetch (API + Upload Azure Blob Storage)
  const originalFetch = window.fetch.bind(window);
  window.fetch = async (input, init = {}) => {
    const url = typeof input === 'string' ? input : input?.url || '';
    const method = (init?.method || (typeof input !== 'string' && input?.method) || 'GET').toUpperCase();

    // Upload simulado para Azure Blob Storage
    if (url.includes(AZURE_HOST) && method === 'PUT') {
      const cleanUrl = url.split('?')[0];
      if (init?.body instanceof Blob) {
        const dataUrl = await fileToDataUrl(init.body);
        mockDb.saveUploadedImage(cleanUrl, dataUrl);
      }
      return new Response(null, { status: 201, statusText: 'Created' });
    }

    // Rotas da API MesaPlus
    if (url.includes(API_PREFIX)) {
      const { status, data } = await routeRequest(method, url, init?.body);
      return new Response(JSON.stringify(data), {
        status,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    return originalFetch(input, init);
  };

  // 2. Interceptar Axios (compatível com Axios 1.x)
  const defaultAxiosAdapter = axios.getAdapter(axios.defaults.adapter);
  axios.defaults.adapter = async (config) => {
    const baseURL = config.baseURL || '';
    const rawUrl = config.url || '';
    const fullUrl = rawUrl.startsWith('http') ? rawUrl : `${baseURL}${rawUrl}`;

    if (fullUrl.includes(API_PREFIX)) {
      const urlWithParams = new URL(fullUrl, window.location.origin);
      if (config.params) {
        Object.entries(config.params).forEach(([k, v]) => {
          if (v !== undefined && v !== null) urlWithParams.searchParams.set(k, String(v));
        });
      }

      const { status, data } = await routeRequest(
        config.method || 'GET',
        urlWithParams.toString(),
        config.data
      );

      const axiosResponse = {
        data,
        status,
        statusText: status >= 200 && status < 300 ? 'OK' : 'Error',
        headers: { 'content-type': 'application/json' },
        config,
        request: null,
      };

      if (status >= 400) {
        throw new axios.AxiosError(
          data?.message || `Request failed with status code ${status}`,
          status === 404 ? 'ERR_BAD_REQUEST' : 'ERR_BAD_RESPONSE',
          config,
          null,
          axiosResponse
        );
      }

      return axiosResponse;
    }

    return defaultAxiosAdapter(config);
  };

  console.info(
    '%c[MesaPlus Mock] Modo 100% Front-End ativo! Use window.resetMesaPlusMock() no console para resetar os dados.',
    'color: #2e7d32; font-weight: bold;'
  );
}