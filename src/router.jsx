import React from "react";

{/*PagesEmpresa*/}
import CadastrarAlimentosEmpresaPage from './pagesEmpresa/cadastrarAlimentosEmpresa/cadastrarAlimentosEmpresa.jsx';
import MeuPerfilEmpresaPage from './pagesEmpresa/meuPerfilEmpresa/meuPerfilEmpresa.jsx';
import SobreNosEmpresaPage from './pagesEmpresa/sobreNosEmpresa/sobreNosEmpresa.jsx';

{/*PagesOng*/}
import FavoritosOngPage from './pagesOng/FavoritosOng/favoritosOng.jsx';
import HomeOngPage from './pagesOng/HomeOng/homeOng.jsx';
import MeuPerfilOngPage from './pagesOng/meuPerfilOng/meuPerfilOng.jsx';
import MeusAlimentosOngPage from './pagesOng/meusAlimentosOng/meusAlimentosOng.jsx';
import SobreNosOngPage from './pagesOng/sobreNosOng/sobreNosOng.jsx';

{/*PagesUsuario*/}
import FavoritosUsuarioPage from './pagesUsuario/FavoritosUsuario/favoritosUsuario.jsx';
import HomeUsuarioPage from './pagesUsuario/HomeUsuario/homeUsuario.jsx';
import MeuPerfilUsuarioPage from './pagesUsuario/MeuPerfilUsuario/meuPerfilUsuario.jsx';
import MeusAlimentosUsuarioPage from './pagesUsuario/meusAlimentosUsuario/meusAlimentosUsuario.jsx';
import SobreNosUsuarioPage from './pagesUsuario/sobreNosUsuario/sobreNosUsuario.jsx';

{/*PagesRegister */}
import LoginPage from './pages/Login/Login.jsx';
import LadingPage from './pages/Lading/landing.jsx';
import HudCadastrosPage from './pages/HudCadastros/HudCadastros.jsx';
import CadastroPessoaPage from './pages/CadastroPessoa/CadastroPessoa.jsx';
import CadastroEmpresaPage from './pages/CadastroEmpresa/CadastroEmpresa.jsx';
import CadastroOngPage from './pages/CadastroOng/CadastroOng.jsx';
import RecuperarSenhaParteEmailPage from './pages/RecuperarSenhaParteEmail/RecuperarSenhaParteEmail.jsx';
import RecuperarSenhaParteCodigoPage from './pages/RecuperarSenhaParteCodigo/RecuperarSenhaParteCodigo.jsx';
import RecuperarNovaSenhaPage from './pages/RecuperarNovaSenha/RecuperarNovaSenha.jsx';

import { Routes, Route } from "react-router-dom";

function AppRoutes() {
  return (
    <Routes>
      {/*RouteRegister*/}
      <Route path="/" element={<LadingPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/hudCadastros" element={<HudCadastrosPage />} />
      <Route path="/cadastroPessoa" element={<CadastroPessoaPage />} />
      <Route path="/cadastroEmpresa" element={<CadastroEmpresaPage />} />
      <Route path="/cadastroOng" element={<CadastroOngPage />} />
      <Route path="/recuperarSenhaParteEmail" element={<RecuperarSenhaParteEmailPage />} />
      <Route path="/recuperarSenhaParteCodigo" element={<RecuperarSenhaParteCodigoPage />} />
      <Route path="/recuperarNovaSenha" element={<RecuperarNovaSenhaPage />} />

      {/*RouteEmpresa*/}
      <Route path="/cadastrarAlimentosEmpresa" element={<CadastrarAlimentosEmpresaPage />} />
      <Route path="/meuPerfilEmpresa" element={<MeuPerfilEmpresaPage />} />
      <Route path="/sobreNosEmpresa" element={<SobreNosEmpresaPage />} />

      {/*RouteOng*/}
      <Route path="/favoritosOng" element={<FavoritosOngPage />} />
      <Route path="/homeOng" element={<HomeOngPage />} />
      <Route path="/meuPerfilOng" element={<MeuPerfilOngPage />} />
      <Route path="/meusAlimentosOng" element={<MeusAlimentosOngPage />} />
      <Route path="/sobreNosOng" element={<SobreNosOngPage />} />

      {/*RouteUsuarios*/}
      <Route path="/favoritosUsuario" element={<FavoritosUsuarioPage />} />
      <Route path="/homeUsuario" element={<HomeUsuarioPage />} />
      <Route path="/meuPerfilUsuario" element={<MeuPerfilUsuarioPage />} />
      <Route path="/meusAlimentosUsuario" element={<MeusAlimentosUsuarioPage />} />
      <Route path="/sobreNosUsuario" element={<SobreNosUsuarioPage />} />
    </Routes>
  );
}

export default AppRoutes;