const STORAGE_KEYS = {
  MASTER: 'caremt_admin_master',
  STAFF: 'caremt_personal',
  PATIENTS: 'caremt_pacientes',
  INVENTORY: 'caremt_inventario',
  DELIVERIES: 'caremt_entregas',
  SESSION: 'caremt_sesion_activa',
  DARK_MODE: 'caremt_dark_mode'
};

const MASTER_ACCESS_KEY = '1234';

let adminMaster = JSON.parse(localStorage.getItem(STORAGE_KEYS.MASTER)) || null;
let personalList = JSON.parse(localStorage.getItem(STORAGE_KEYS.STAFF)) || [];
let pacientesList = JSON.parse(localStorage.getItem(STORAGE_KEYS.PATIENTS)) || [];
let inventarioList = JSON.parse(localStorage.getItem(STORAGE_KEYS.INVENTORY)) || [];
let entregasList = JSON.parse(localStorage.getItem(STORAGE_KEYS.DELIVERIES)) || [];
let sesionActiva = JSON.parse(sessionStorage.getItem(STORAGE_KEYS.SESSION)) || null;

// Referencias de Autenticación
const authView = document.getElementById('auth-view');
const appShell = document.getElementById('app-shell');
const tabLogin = document.getElementById('tab-login');
const tabMaster = document.getElementById('tab-master');
const formLogin = document.getElementById('form-login');
const formMaster = document.getElementById('form-master');
const authMessage = document.getElementById('auth-message');

// Referencias de Navegación y Cabecera
const navItems = document.querySelectorAll('.nav-item');
const viewSections = document.querySelectorAll('.view-section');
const sectionTitle = document.getElementById('section-title');
const sectionSubtitle = document.getElementById('section-subtitle');
const liveClock = document.getElementById('live-clock');
const activeUserName = document.getElementById('active-user-name');
const activeUserRole = document.getElementById('active-user-role');
const btnLogout = document.getElementById('btn-logout');
const sidebar = document.getElementById('sidebar');
const btnOpenSidebar = document.getElementById('btn-open-sidebar');
const btnCloseSidebar = document.getElementById('btn-close-sidebar');
const btnToggleDarkMode = document.getElementById('toggle-dark-mode');

const SECTION_META = {
  dashboard: {
    title: 'Panel Principal',
    subtitle: 'Registro Clínico y Control de Suministros'
  },
  patients: {
    title: 'Pacientes',
    subtitle: 'Registro, edición, búsqueda y control clínico de pacientes'
  },
  inventory: {
    title: 'Inventario / Almacén',
    subtitle: 'Control de existencias, lotes, categorías y vencimientos'
  },
  deliveries: {
    title: 'Entregas a Pacientes',
    subtitle: 'Despacho de suministros con ajuste automático de almacén'
  },
  staff: {
    title: 'Gestión de Personal',
    subtitle: 'Inscripción y administración de trabajadores por el Admin Master'
  },
  reports: {
    title: 'Reportes y Excel',
    subtitle: 'Exportación a CSV/Excel e impresión de resúmenes'
  },
  manual: {
    title: 'Manual de Usuario',
    subtitle: 'Guía rápida de operación del sistema División CAREMT Pro'
  }
};

function aplicarModoOscuro(activo) {
  document.body.classList.toggle('dark-mode', activo);
  if (btnToggleDarkMode) {
    btnToggleDarkMode.textContent = activo ? 'Modo claro' : 'Modo oscuro';
  }
}

aplicarModoOscuro(localStorage.getItem(STORAGE_KEYS.DARK_MODE) === 'true');

if (btnToggleDarkMode) {
  btnToggleDarkMode.addEventListener('click', () => {
    const siguienteEstado = !document.body.classList.contains('dark-mode');
    localStorage.setItem(STORAGE_KEYS.DARK_MODE, String(siguienteEstado));
    aplicarModoOscuro(siguienteEstado);
  });
}

function mostrarMensajeAuth(texto, tipo = '') {
  authMessage.textContent = texto;
  authMessage.className = 'auth-msg';
  if (tipo) authMessage.classList.add(tipo);
}

function alternarPestanaAuth(modo) {
  const esLogin = modo === 'login';
  tabLogin.classList.toggle('active', esLogin);
  tabMaster.classList.toggle('active', !esLogin);
  formLogin.classList.toggle('hidden', !esLogin);
  formMaster.classList.toggle('hidden', esLogin);
  mostrarMensajeAuth('');
}

tabLogin.addEventListener('click', () => alternarPestanaAuth('login'));
tabMaster.addEventListener('click', () => alternarPestanaAuth('master'));

// Registro de Admin Master con llave 1234
formMaster.addEventListener('submit', (e) => {
  e.preventDefault();

  const nombre = document.getElementById('master-nombre').value.trim();
  const apellido = document.getElementById('master-apellido').value.trim();
  const cedula = document.getElementById('master-cedula').value.trim();
  const grado = document.getElementById('master-grado').value;
  const usuario = document.getElementById('master-user').value.trim();
  const password = document.getElementById('master-pass').value;
  const confirm = document.getElementById('master-confirm').value;
  const llave = document.getElementById('master-key').value.trim();

  if (llave !== MASTER_ACCESS_KEY) {
    mostrarMensajeAuth('Llave de acceso incorrecta. No se puede registrar como Administrador Master.', 'error');
    return;
  }

  if (password !== confirm) {
    mostrarMensajeAuth('Las contraseñas no coinciden.', 'error');
    return;
  }

  if (password.length < 6) {
    mostrarMensajeAuth('La contraseña debe tener al menos 6 caracteres.', 'error');
    return;
  }

  const nuevoMaster = {
    nombre,
    apellido,
    cedula,
    grado,
    usuario,
    password,
    rol: 'Admin Master'
  };

  adminMaster = nuevoMaster;
  localStorage.setItem(STORAGE_KEYS.MASTER, JSON.stringify(adminMaster));

  formMaster.reset();
  alternarPestanaAuth('login');
  document.getElementById('login-user').value = usuario;
  mostrarMensajeAuth('Administrador Master registrado correctamente. Ahora inicia sesión.', 'success');
});

// Inicio de sesión (Admin Master o Trabajador)
formLogin.addEventListener('submit', (e) => {
  e.preventDefault();

  const usuarioIngresado = document.getElementById('login-user').value.trim();
  const passwordIngresada = document.getElementById('login-pass').value;

  if (
    adminMaster &&
    adminMaster.usuario.toLowerCase() === usuarioIngresado.toLowerCase() &&
    adminMaster.password === passwordIngresada
  ) {
    sesionActiva = {
      nombre: `${adminMaster.nombre} ${adminMaster.apellido}`.trim() || adminMaster.usuario,
      usuario: adminMaster.usuario,
      rol: 'Admin Master',
      esMaster: true
    };
    iniciarSesionActiva();
    return;
  }

  const trabajador = personalList.find(
    (emp) =>
      emp.usuario.toLowerCase() === usuarioIngresado.toLowerCase() &&
      emp.password === passwordIngresada
  );

  if (trabajador) {
    sesionActiva = {
      nombre: trabajador.nombre,
      usuario: trabajador.usuario,
      rol: trabajador.rol,
      esMaster: false
    };
    iniciarSesionActiva();
    return;
  }

  mostrarMensajeAuth('Usuario o contraseña inválidos. Si aún no existe el Master, regístralo primero.', 'error');
});

function iniciarSesionActiva() {
  sessionStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify(sesionActiva));
  authView.classList.add('hidden');
  appShell.classList.remove('hidden');
  formLogin.reset();
  mostrarMensajeAuth('');

  activeUserName.textContent = sesionActiva.nombre;
  activeUserRole.textContent = sesionActiva.rol;

  const navStaffBtn = document.getElementById('nav-staff-btn');
  if (navStaffBtn) {
    navStaffBtn.classList.toggle('hidden', !sesionActiva.esMaster);
  }

  const resumenTexto = document.getElementById('master-summary-text');
  if (resumenTexto && adminMaster) {
    resumenTexto.textContent = `Administrador Master: ${adminMaster.nombre} ${adminMaster.apellido} (${adminMaster.grado}) | Sesión actual: ${sesionActiva.nombre} (${sesionActiva.rol}).`;
  }

  cambiarSeccion('dashboard');
  refrescarTodo();
}

btnLogout.addEventListener('click', () => {
  sesionActiva = null;
  sessionStorage.removeItem(STORAGE_KEYS.SESSION);
  appShell.classList.add('hidden');
  authView.classList.remove('hidden');
  alternarPestanaAuth('login');
});

// Navegación entre vistas
function cambiarSeccion(seccion) {
  if (seccion === 'staff' && sesionActiva && !sesionActiva.esMaster) {
    seccion = 'dashboard';
  }

  navItems.forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.section === seccion);
  });

  viewSections.forEach((sec) => {
    sec.classList.toggle('hidden', sec.id !== `view-${seccion}`);
  });

  const meta = SECTION_META[seccion] || SECTION_META.dashboard;
  sectionTitle.textContent = meta.title;
  sectionSubtitle.textContent = meta.subtitle;

  if (seccion === 'deliveries') {
    cargarSelectoresEntrega();
  }
  if (seccion === 'reports') {
    renderizarResumenReporte();
  }

  sidebar.classList.remove('open');
}

navItems.forEach((btn) => {
  btn.addEventListener('click', () => {
    cambiarSeccion(btn.dataset.section);
  });
});

if (btnOpenSidebar) {
  btnOpenSidebar.addEventListener('click', () => sidebar.classList.add('open'));
}
if (btnCloseSidebar) {
  btnCloseSidebar.addEventListener('click', () => sidebar.classList.remove('open'));
}

// Reloj en vivo
function actualizarReloj() {
  const ahora = new Date();
  liveClock.textContent = ahora.toLocaleTimeString('es-VE', { hour12: true });
}
setInterval(actualizarReloj, 1000);
actualizarReloj();

// Persistencia y contadores
function guardarDatos() {
  localStorage.setItem(STORAGE_KEYS.STAFF, JSON.stringify(personalList));
  localStorage.setItem(STORAGE_KEYS.PATIENTS, JSON.stringify(pacientesList));
  localStorage.setItem(STORAGE_KEYS.INVENTORY, JSON.stringify(inventarioList));
  localStorage.setItem(STORAGE_KEYS.DELIVERIES, JSON.stringify(entregasList));
  actualizarEstadisticas();
}

function actualizarEstadisticas() {
  const totalPacientes = document.getElementById('stat-total-pacientes');
  const totalInsumos = document.getElementById('stat-total-insumos');
  const totalStock = document.getElementById('stat-total-stock');
  const totalEntregas = document.getElementById('stat-total-entregas');

  if (totalPacientes) totalPacientes.textContent = pacientesList.length;
  if (totalInsumos) totalInsumos.textContent = inventarioList.length;
  if (totalStock) {
    const sumaStock = inventarioList.reduce((acc, item) => acc + (Number(item.cantidad) || 0), 0);
    totalStock.textContent = sumaStock;
  }
  if (totalEntregas) totalEntregas.textContent = entregasList.length;
}

// ==========================================
// CÁLCULO AUTOMÁTICO DE EDAD
// ==========================================
function calcularEdadDesdeFecha(fechaNacimientoStr) {
  if (!fechaNacimientoStr) return '';
  const partes = fechaNacimientoStr.split('-');
  if (partes.length !== 3) return '';

  const anio = Number(partes[0]);
  const mes = Number(partes[1]) - 1;
  const dia = Number(partes[2]);

  const nacimiento = new Date(anio, mes, dia);
  if (Number.isNaN(nacimiento.getTime())) return '';

  const hoy = new Date();
  if (nacimiento > hoy) return 0;

  let edad = hoy.getFullYear() - nacimiento.getFullYear();
  const diferenciaMeses = hoy.getMonth() - nacimiento.getMonth();
  if (diferenciaMeses < 0 || (diferenciaMeses === 0 && hoy.getDate() < nacimiento.getDate())) {
    edad--;
  }

  return Math.max(0, edad);
}

const inputNacimiento = document.getElementById('paciente-nacimiento');
const inputEdad = document.getElementById('paciente-edad');

function sincronizarEdadAutomatica() {
  if (!inputNacimiento || !inputEdad) return;
  const edadCalculada = calcularEdadDesdeFecha(inputNacimiento.value);
  inputEdad.value = edadCalculada === '' ? '' : edadCalculada;
}

if (inputNacimiento) {
  inputNacimiento.addEventListener('change', sincronizarEdadAutomatica);
  inputNacimiento.addEventListener('input', sincronizarEdadAutomatica);
}

// ==========================================
// MÓDULO PACIENTES (CRUD)
// ==========================================
const formPaciente = document.getElementById('form-paciente');
const buscarPaciente = document.getElementById('buscar-paciente');
const btnCancelarPaciente = document.getElementById('btn-cancelar-paciente');

formPaciente.addEventListener('submit', (e) => {
  e.preventDefault();
  sincronizarEdadAutomatica();

  const idEdicion = document.getElementById('paciente-id').value;
  const fechaNacimiento = document.getElementById('paciente-nacimiento').value;
  const edadCalculada = calcularEdadDesdeFecha(fechaNacimiento);

  if (!fechaNacimiento || edadCalculada === '') {
    alert('Selecciona una fecha de nacimiento válida.');
    return;
  }

  const pacienteData = {
    id: idEdicion || Date.now().toString(),
    cedula: document.getElementById('paciente-cedula').value.trim(),
    nombre: document.getElementById('paciente-nombre').value.trim(),
    fechaNacimiento,
    edad: String(edadCalculada),
    sexo: document.getElementById('paciente-sexo').value,
    telefono: document.getElementById('paciente-telefono').value.trim(),
    programa: document.getElementById('paciente-programa').value,
    diagnostico: document.getElementById('paciente-diagnostico').value.trim()
  };

  if (idEdicion) {
    const idx = pacientesList.findIndex((p) => p.id === idEdicion);
    if (idx !== -1) pacientesList[idx] = pacienteData;
  } else {
    pacientesList.push(pacienteData);
  }

  guardarDatos();
  limpiarFormPaciente();
  renderizarPacientes();
  cargarSelectoresEntrega();
});

function editarPaciente(id) {
  const p = pacientesList.find((item) => item.id === id);
  if (!p) return;

  document.getElementById('paciente-id').value = p.id;
  document.getElementById('paciente-cedula').value = p.cedula;
  document.getElementById('paciente-nombre').value = p.nombre;
  document.getElementById('paciente-nacimiento').value = p.fechaNacimiento || '';
  document.getElementById('paciente-edad').value =
    p.fechaNacimiento ? calcularEdadDesdeFecha(p.fechaNacimiento) : (p.edad || '');
  document.getElementById('paciente-sexo').value = p.sexo;
  document.getElementById('paciente-telefono').value = p.telefono;
  document.getElementById('paciente-programa').value = p.programa;
  document.getElementById('paciente-diagnostico').value = p.diagnostico;

  document.getElementById('titulo-form-paciente').textContent = 'Editar Paciente';
  document.getElementById('btn-guardar-paciente').textContent = 'Actualizar Paciente';
  btnCancelarPaciente.classList.remove('hidden');
  formPaciente.scrollIntoView({ behavior: 'smooth' });
}

function eliminarPaciente(id) {
  if (!confirm('¿Seguro que deseas eliminar este paciente?')) return;
  pacientesList = pacientesList.filter((p) => p.id !== id);
  guardarDatos();
  renderizarPacientes();
  cargarSelectoresEntrega();
}

function limpiarFormPaciente() {
  formPaciente.reset();
  document.getElementById('paciente-id').value = '';
  if (inputEdad) inputEdad.value = '';
  document.getElementById('titulo-form-paciente').textContent = 'Registro de Paciente';
  document.getElementById('btn-guardar-paciente').textContent = 'Guardar Paciente';
  btnCancelarPaciente.classList.add('hidden');
}

btnCancelarPaciente.addEventListener('click', limpiarFormPaciente);
buscarPaciente.addEventListener('input', renderizarPacientes);

function renderizarPacientes() {
  const tbody = document.getElementById('tabla-pacientes-body');
  const filtro = (buscarPaciente.value || '').toLowerCase().trim();

  const filtrados = pacientesList.filter(
    (p) =>
      p.cedula.toLowerCase().includes(filtro) ||
      p.nombre.toLowerCase().includes(filtro) ||
      p.programa.toLowerCase().includes(filtro)
  );

  if (filtrados.length === 0) {
    tbody.innerHTML = '<tr><td colspan="8">No hay pacientes registrados que coincidan.</td></tr>';
    return;
  }

  tbody.innerHTML = filtrados
    .map((p) => {
      const edadMostrar = p.fechaNacimiento ? calcularEdadDesdeFecha(p.fechaNacimiento) : (p.edad || '0');
      const fechaMostrar = p.fechaNacimiento || '—';
      return `
        <tr>
          <td>${escapeHTML(p.cedula)}</td>
          <td>${escapeHTML(p.nombre)}</td>
          <td>${escapeHTML(fechaMostrar)} (${escapeHTML(edadMostrar)} años)</td>
          <td>${escapeHTML(p.sexo)}</td>
          <td>${escapeHTML(p.telefono || '—')}</td>
          <td>${escapeHTML(p.programa)}</td>
          <td>${escapeHTML(p.diagnostico)}</td>
          <td>
            <div class="action-group">
              <button type="button" class="btn btn-sm btn-edit" onclick="editarPaciente('${p.id}')">Editar</button>
              <button type="button" class="btn btn-sm btn-delete" onclick="eliminarPaciente('${p.id}')">Eliminar</button>
            </div>
          </td>
        </tr>
      `;
    })
    .join('');
}

// ==========================================
// MÓDULO INVENTARIO / ALMACÉN (CRUD)
// ==========================================
const formInsumo = document.getElementById('form-insumo');
const buscarInsumo = document.getElementById('buscar-insumo');
const btnCancelarInsumo = document.getElementById('btn-cancelar-insumo');

formInsumo.addEventListener('submit', (e) => {
  e.preventDefault();
  const idEdicion = document.getElementById('insumo-id').value;
  const cantidadNum = Math.max(0, Number(document.getElementById('insumo-cantidad').value) || 0);

  const insumoData = {
    id: idEdicion || Date.now().toString(),
    codigo: document.getElementById('insumo-codigo').value.trim(),
    nombre: document.getElementById('insumo-nombre').value.trim(),
    categoria: document.getElementById('insumo-categoria').value,
    unidad: document.getElementById('insumo-unidad').value.trim(),
    cantidad: cantidadNum,
    vencimiento: document.getElementById('insumo-vencimiento').value
  };

  if (idEdicion) {
    const idx = inventarioList.findIndex((item) => item.id === idEdicion);
    if (idx !== -1) inventarioList[idx] = insumoData;
  } else {
    inventarioList.push(insumoData);
  }

  guardarDatos();
  limpiarFormInsumo();
  renderizarInventario();
  cargarSelectoresEntrega();
});

function editarInsumo(id) {
  const item = inventarioList.find((i) => i.id === id);
  if (!item) return;

  document.getElementById('insumo-id').value = item.id;
  document.getElementById('insumo-codigo').value = item.codigo;
  document.getElementById('insumo-nombre').value = item.nombre;
  document.getElementById('insumo-categoria').value = item.categoria;
  document.getElementById('insumo-unidad').value = item.unidad;
  document.getElementById('insumo-cantidad').value = item.cantidad;
  document.getElementById('insumo-vencimiento').value = item.vencimiento;

  document.getElementById('titulo-form-insumo').textContent = 'Editar Suministro Médico';
  document.getElementById('btn-guardar-insumo').textContent = 'Actualizar Suministro';
  btnCancelarInsumo.classList.remove('hidden');
  formInsumo.scrollIntoView({ behavior: 'smooth' });
}

function eliminarInsumo(id) {
  if (!confirm('¿Seguro que deseas eliminar este suministro del almacén?')) return;
  inventarioList = inventarioList.filter((i) => i.id !== id);
  guardarDatos();
  renderizarInventario();
  cargarSelectoresEntrega();
}

function limpiarFormInsumo() {
  formInsumo.reset();
  document.getElementById('insumo-id').value = '';
  document.getElementById('titulo-form-insumo').textContent = 'Registro de Suministro Médico';
  document.getElementById('btn-guardar-insumo').textContent = 'Guardar Suministro';
  btnCancelarInsumo.classList.add('hidden');
}

btnCancelarInsumo.addEventListener('click', limpiarFormInsumo);
buscarInsumo.addEventListener('input', renderizarInventario);

function renderizarInventario() {
  const tbody = document.getElementById('tabla-inventario-body');
  const filtro = (buscarInsumo.value || '').toLowerCase().trim();

  const filtrados = inventarioList.filter(
    (item) =>
      item.codigo.toLowerCase().includes(filtro) ||
      item.nombre.toLowerCase().includes(filtro) ||
      item.categoria.toLowerCase().includes(filtro)
  );

  if (filtrados.length === 0) {
    tbody.innerHTML = '<tr><td colspan="7">No hay suministros registrados en el almacén.</td></tr>';
    return;
  }

  tbody.innerHTML = filtrados
    .map((item) => {
      const stockBajo = Number(item.cantidad) <= 10;
      const pillClass = stockBajo ? 'stock-low' : 'stock-ok';
      return `
        <tr>
          <td>${escapeHTML(item.codigo)}</td>
          <td>${escapeHTML(item.nombre)}</td>
          <td>${escapeHTML(item.categoria)}</td>
          <td>${escapeHTML(item.unidad)}</td>
          <td><span class="stock-pill ${pillClass}">${Number(item.cantidad)}</span></td>
          <td>${escapeHTML(item.vencimiento || '—')}</td>
          <td>
            <div class="action-group">
              <button type="button" class="btn btn-sm btn-edit" onclick="editarInsumo('${item.id}')">Editar</button>
              <button type="button" class="btn btn-sm btn-delete" onclick="eliminarInsumo('${item.id}')">Eliminar</button>
            </div>
          </td>
        </tr>
      `;
    })
    .join('');
}

// ==========================================
// MÓDULO ENTREGAS A PACIENTES (CRUD + STOCK)
// ==========================================
const formEntrega = document.getElementById('form-entrega');
const buscarEntrega = document.getElementById('buscar-entrega');
const btnCancelarEntrega = document.getElementById('btn-cancelar-entrega');

function cargarSelectoresEntrega() {
  const selPaciente = document.getElementById('entrega-paciente');
  const selInsumo = document.getElementById('entrega-insumo');
  if (!selPaciente || !selInsumo) return;

  const valorPacienteActual = selPaciente.value;
  const valorInsumoActual = selInsumo.value;

  selPaciente.innerHTML =
    '<option value="">Selecciona un paciente...</option>' +
    pacientesList
      .map((p) => `<option value="${p.id}">${escapeHTML(p.cedula)} - ${escapeHTML(p.nombre)}</option>`)
      .join('');

  selInsumo.innerHTML =
    '<option value="">Selecciona un insumo...</option>' +
    inventarioList
      .map(
        (i) =>
          `<option value="${i.id}">${escapeHTML(i.codigo)} - ${escapeHTML(i.nombre)} (Stock: ${Number(i.cantidad)})</option>`
      )
      .join('');

  if (valorPacienteActual) selPaciente.value = valorPacienteActual;
  if (valorInsumoActual) selInsumo.value = valorInsumoActual;
}

formEntrega.addEventListener('submit', (e) => {
  e.preventDefault();

  const idEdicion = document.getElementById('entrega-id').value;
  const pacienteId = document.getElementById('entrega-paciente').value;
  const insumoId = document.getElementById('entrega-insumo').value;
  const nuevaCantidad = Math.max(1, Number(document.getElementById('entrega-cantidad').value) || 1);
  const fecha = document.getElementById('entrega-fecha').value;
  const observacion = document.getElementById('entrega-observacion').value.trim();

  const paciente = pacientesList.find((p) => p.id === pacienteId);
  const insumoNuevo = inventarioList.find((i) => i.id === insumoId);

  if (!paciente || !insumoNuevo) {
    alert('Selecciona un paciente y un suministro válido.');
    return;
  }

  if (idEdicion) {
    const idx = entregasList.findIndex((ent) => ent.id === idEdicion);
    if (idx === -1) return;

    const entregaAnterior = entregasList[idx];
    const insumoAnterior = inventarioList.find((i) => i.id === entregaAnterior.insumoId);

    if (insumoAnterior) {
      insumoAnterior.cantidad = Number(insumoAnterior.cantidad) + Number(entregaAnterior.cantidad);
    }

    if (Number(insumoNuevo.cantidad) < nuevaCantidad) {
      if (insumoAnterior) {
        insumoAnterior.cantidad = Number(insumoAnterior.cantidad) - Number(entregaAnterior.cantidad);
      }
      alert(`Stock insuficiente para ${insumoNuevo.nombre}. Disponible: ${insumoNuevo.cantidad}`);
      return;
    }

    insumoNuevo.cantidad = Number(insumoNuevo.cantidad) - nuevaCantidad;

    entregasList[idx] = {
      id: idEdicion,
      pacienteId,
      pacienteNombre: `${paciente.nombre} (${paciente.cedula})`,
      insumoId,
      insumoNombre: insumoNuevo.nombre,
      cantidad: nuevaCantidad,
      fecha,
      observacion
    };
  } else {
    if (Number(insumoNuevo.cantidad) < nuevaCantidad) {
      alert(`Stock insuficiente para ${insumoNuevo.nombre}. Disponible: ${insumoNuevo.cantidad}`);
      return;
    }

    insumoNuevo.cantidad = Number(insumoNuevo.cantidad) - nuevaCantidad;

    entregasList.push({
      id: Date.now().toString(),
      pacienteId,
      pacienteNombre: `${paciente.nombre} (${paciente.cedula})`,
      insumoId,
      insumoNombre: insumoNuevo.nombre,
      cantidad: nuevaCantidad,
      fecha,
      observacion
    });
  }

  guardarDatos();
  limpiarFormEntrega();
  renderizarInventario();
  renderizarEntregas();
  cargarSelectoresEntrega();
});

function editarEntrega(id) {
  const ent = entregasList.find((e) => e.id === id);
  if (!ent) return;

  cargarSelectoresEntrega();
  document.getElementById('entrega-id').value = ent.id;
  document.getElementById('entrega-paciente').value = ent.pacienteId;
  document.getElementById('entrega-insumo').value = ent.insumoId;
  document.getElementById('entrega-cantidad').value = ent.cantidad;
  document.getElementById('entrega-fecha').value = ent.fecha;
  document.getElementById('entrega-observacion').value = ent.observacion || '';

  document.getElementById('titulo-form-entrega').textContent = 'Editar Entrega de Suministros';
  document.getElementById('btn-guardar-entrega').textContent = 'Actualizar Entrega';
  btnCancelarEntrega.classList.remove('hidden');
  formEntrega.scrollIntoView({ behavior: 'smooth' });
}

function eliminarEntrega(id) {
  if (!confirm('¿Seguro que deseas eliminar esta entrega y devolver las unidades al almacén?')) return;

  const ent = entregasList.find((e) => e.id === id);
  if (ent) {
    const insumo = inventarioList.find((i) => i.id === ent.insumoId);
    if (insumo) {
      insumo.cantidad = Number(insumo.cantidad) + Number(ent.cantidad);
    }
  }

  entregasList = entregasList.filter((e) => e.id !== id);
  guardarDatos();
  renderizarInventario();
  renderizarEntregas();
  cargarSelectoresEntrega();
}

function limpiarFormEntrega() {
  formEntrega.reset();
  document.getElementById('entrega-id').value = '';
  document.getElementById('titulo-form-entrega').textContent = 'Registrar Entrega de Suministros';
  document.getElementById('btn-guardar-entrega').textContent = 'Registrar Entrega';
  btnCancelarEntrega.classList.add('hidden');
}

btnCancelarEntrega.addEventListener('click', limpiarFormEntrega);
buscarEntrega.addEventListener('input', renderizarEntregas);

function renderizarEntregas() {
  const tbody = document.getElementById('tabla-entregas-body');
  const filtro = (buscarEntrega.value || '').toLowerCase().trim();

  const filtradas = entregasList.filter(
    (e) =>
      e.pacienteNombre.toLowerCase().includes(filtro) ||
      e.insumoNombre.toLowerCase().includes(filtro) ||
      (e.observacion || '').toLowerCase().includes(filtro)
  );

  if (filtradas.length === 0) {
    tbody.innerHTML = '<tr><td colspan="6">No hay entregas registradas.</td></tr>';
    return;
  }

  tbody.innerHTML = filtradas
    .map(
      (e) => `
      <tr>
        <td>${escapeHTML(e.fecha)}</td>
        <td>${escapeHTML(e.pacienteNombre)}</td>
        <td>${escapeHTML(e.insumoNombre)}</td>
        <td><strong>${Number(e.cantidad)}</strong></td>
        <td>${escapeHTML(e.observacion || '—')}</td>
        <td>
          <div class="action-group">
            <button type="button" class="btn btn-sm btn-edit" onclick="editarEntrega('${e.id}')">Editar</button>
            <button type="button" class="btn btn-sm btn-delete" onclick="eliminarEntrega('${e.id}')">Eliminar</button>
          </div>
        </td>
      </tr>
    `
    )
    .join('');
}

// ==========================================
// MÓDULO GESTIÓN DE PERSONAL (SOLO MASTER)
// ==========================================
const formPersonal = document.getElementById('form-personal');
const buscarPersonal = document.getElementById('buscar-personal');
const btnCancelarPersonal = document.getElementById('btn-cancelar-personal');

formPersonal.addEventListener('submit', (e) => {
  e.preventDefault();

  if (!sesionActiva || !sesionActiva.esMaster) {
    alert('Solo el Administrador Master puede inscribir o modificar trabajadores.');
    return;
  }

  const idEdicion = document.getElementById('personal-id').value;
  const nombre = document.getElementById('personal-nombre').value.trim();
  const cedula = document.getElementById('personal-cedula').value.trim();
  const usuario = document.getElementById('personal-usuario').value.trim();
  const password = document.getElementById('personal-password').value;
  const rol = document.getElementById('personal-rol').value;

  const usuarioDuplicado = personalList.some(
    (emp) => emp.usuario.toLowerCase() === usuario.toLowerCase() && emp.id !== idEdicion
  );
  const chocaConMaster = adminMaster && adminMaster.usuario.toLowerCase() === usuario.toLowerCase();

  if (usuarioDuplicado || chocaConMaster) {
    alert('Ese nombre de usuario ya está en uso. Elige otro.');
    return;
  }

  const trabajadorData = {
    id: idEdicion || Date.now().toString(),
    nombre,
    cedula,
    usuario,
    password,
    rol
  };

  if (idEdicion) {
    const idx = personalList.findIndex((emp) => emp.id === idEdicion);
    if (idx !== -1) personalList[idx] = trabajadorData;
  } else {
    personalList.push(trabajadorData);
  }

  guardarDatos();
  limpiarFormPersonal();
  renderizarPersonal();
});

function editarPersonal(id) {
  const emp = personalList.find((item) => item.id === id);
  if (!emp) return;

  document.getElementById('personal-id').value = emp.id;
  document.getElementById('personal-nombre').value = emp.nombre;
  document.getElementById('personal-cedula').value = emp.cedula;
  document.getElementById('personal-usuario').value = emp.usuario;
  document.getElementById('personal-password').value = emp.password;
  document.getElementById('personal-rol').value = emp.rol;

  document.getElementById('titulo-form-personal').textContent = 'Editar Trabajador';
  document.getElementById('btn-guardar-personal').textContent = 'Actualizar Trabajador';
  btnCancelarPersonal.classList.remove('hidden');
  formPersonal.scrollIntoView({ behavior: 'smooth' });
}

function eliminarPersonal(id) {
  if (!confirm('¿Seguro que deseas eliminar este usuario trabajador?')) return;
  personalList = personalList.filter((emp) => emp.id !== id);
  guardarDatos();
  renderizarPersonal();
}

function limpiarFormPersonal() {
  formPersonal.reset();
  document.getElementById('personal-id').value = '';
  document.getElementById('titulo-form-personal').textContent = 'Inscribir Trabajador / Usuario Operativo';
  document.getElementById('btn-guardar-personal').textContent = 'Guardar Trabajador';
  btnCancelarPersonal.classList.add('hidden');
}

btnCancelarPersonal.addEventListener('click', limpiarFormPersonal);
buscarPersonal.addEventListener('input', renderizarPersonal);

function renderizarPersonal() {
  const tbody = document.getElementById('tabla-personal-body');
  if (!tbody) return;

  const filtro = (buscarPersonal.value || '').toLowerCase().trim();
  const filtrados = personalList.filter(
    (emp) =>
      emp.nombre.toLowerCase().includes(filtro) ||
      emp.cedula.toLowerCase().includes(filtro) ||
      emp.usuario.toLowerCase().includes(filtro) ||
      emp.rol.toLowerCase().includes(filtro)
  );

  if (filtrados.length === 0) {
    tbody.innerHTML = '<tr><td colspan="5">No hay trabajadores inscritos todavía.</td></tr>';
    return;
  }

  tbody.innerHTML = filtrados
    .map(
      (emp) => `
      <tr>
        <td>${escapeHTML(emp.nombre)}</td>
        <td>${escapeHTML(emp.cedula)}</td>
        <td>${escapeHTML(emp.usuario)}</td>
        <td>${escapeHTML(emp.rol)}</td>
        <td>
          <div class="action-group">
            <button type="button" class="btn btn-sm btn-edit" onclick="editarPersonal('${emp.id}')">Editar</button>
            <button type="button" class="btn btn-sm btn-delete" onclick="eliminarPersonal('${emp.id}')">Eliminar</button>
          </div>
        </td>
      </tr>
    `
    )
    .join('');
}

// ==========================================
// REPORTES Y EXPORTACIÓN EXCEL (CSV)
// ==========================================
function renderizarResumenReporte() {
  const contenedor = document.getElementById('resumen-reporte-contenido');
  if (!contenedor) return;

  const totalStock = inventarioList.reduce((acc, i) => acc + (Number(i.cantidad) || 0), 0);
  contenedor.innerHTML = `
    <p><strong>División CAREMT Pro</strong> — Resumen Actualizado</p>
    <p>Pacientes registrados: <strong>${pacientesList.length}</strong> | Suministros en catálogo: <strong>${inventarioList.length}</strong> | Unidades en existencia: <strong>${totalStock}</strong> | Entregas despachadas: <strong>${entregasList.length}</strong> | Personal operativo: <strong>${personalList.length}</strong></p>
  `;
}

function descargarCSV(nombreArchivo, encabezados, filas) {
  const separador = ';';
  const lineas = [
    encabezados.map((h) => `"${String(h).replace(/"/g, '""')}"`).join(separador),
    ...filas.map((fila) =>
      fila.map((celda) => `"${String(celda ?? '').replace(/"/g, '""')}"`).join(separador)
    )
  ];

  const bom = '\uFEFF';
  const blob = new Blob([bom + lineas.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const enlace = document.createElement('a');
  enlace.href = url;
  enlace.download = nombreArchivo;
  document.body.appendChild(enlace);
  enlace.click();
  document.body.removeChild(enlace);
  URL.revokeObjectURL(url);
}

document.getElementById('btn-exportar-pacientes').addEventListener('click', () => {
  descargarCSV(
    'caremt_pro_pacientes.csv',
    ['Cédula', 'Nombre y Apellido', 'Fecha de Nacimiento', 'Edad', 'Sexo', 'Teléfono', 'Programa', 'Diagnóstico'],
    pacientesList.map((p) => {
      const edadCalc = p.fechaNacimiento ? calcularEdadDesdeFecha(p.fechaNacimiento) : (p.edad || '');
      return [
        p.cedula,
        p.nombre,
        p.fechaNacimiento || '',
        edadCalc,
        p.sexo,
        p.telefono,
        p.programa,
        p.diagnostico
      ];
    })
  );
});

document.getElementById('btn-exportar-inventario').addEventListener('click', () => {
  descargarCSV(
    'caremt_pro_inventario.csv',
    ['Código / Lote', 'Insumo', 'Categoría', 'Unidad', 'Stock Disponible', 'Vencimiento'],
    inventarioList.map((i) => [i.codigo, i.nombre, i.categoria, i.unidad, i.cantidad, i.vencimiento])
  );
});

document.getElementById('btn-exportar-entregas').addEventListener('click', () => {
  descargarCSV(
    'caremt_pro_entregas.csv',
    ['Fecha', 'Paciente', 'Insumo Entregado', 'Cantidad', 'Observación'],
    entregasList.map((e) => [e.fecha, e.pacienteNombre, e.insumoNombre, e.cantidad, e.observacion])
  );
});

document.getElementById('btn-imprimir-reporte').addEventListener('click', () => {
  renderizarResumenReporte();
  window.print();
});

function escapeHTML(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function refrescarTodo() {
  actualizarEstadisticas();
  renderizarPacientes();
  renderizarInventario();
  renderizarEntregas();
  renderizarPersonal();
  cargarSelectoresEntrega();
  renderizarResumenReporte();
}

// Restaurar sesión si ya estaba abierta en esta pestaña
if (sesionActiva) {
  iniciarSesionActiva();
} else {
  actualizarEstadisticas();
}