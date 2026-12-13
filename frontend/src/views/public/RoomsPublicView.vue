<script setup>
import { ref, computed, watch, onMounted } from 'vue';
import { fetchRooms } from '../../services/roomService';

const backendUrl = import.meta.env.VITE_BACKEND_URL || 'http://127.0.0.1:8000';
const ITEMS_PER_PAGE = 10;

const rooms = ref([]);
const isLoading = ref(true);
const errorMessage = ref('');
const currentPage = ref(1);

// Filtros (alineados con la vista de administración + tipo para usuarios)
const searchQuery = ref('');
const statusFilter = ref('');
const typeFilter = ref('');

const roomTypes = [
  'Estandar',
  'Doble',
  'Suite',
  'Suite Presidencial',
  'Familiar',
  'Cabaña',
];

const roomStatuses = [
  {
    value: 'disponible',
    label: 'Disponible',
    badge: 'bg-emerald-100 text-emerald-700 border-emerald-200',
    dot: 'bg-emerald-500',
  },
  {
    value: 'ocupada',
    label: 'Revisar disponibilidad',
    badge: 'bg-amber-100 text-amber-700 border-amber-200',
    dot: 'bg-amber-500',
  },
];

const getStatusInfo = (status) => {
  return (
    roomStatuses.find((s) => s.value === status) || {
      label: status || 'Sin estado',
      badge: 'bg-slate-100 text-slate-700 border-slate-200',
      dot: 'bg-slate-400',
    }
  );
};

const getImageUrl = (path) => {
  if (!path) return '';
  if (path.startsWith('http')) return path;
  return `${backendUrl}${path}`;
};

const formatCurrency = (value) => {
  return new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    maximumFractionDigits: 0,
  }).format(Number(value || 0));
};

const availableTypes = computed(() => {
  const fromRooms = rooms.value.map((r) => r.type).filter(Boolean);
  return Array.from(new Set([...roomTypes, ...fromRooms]));
});

const hasActiveFilters = computed(
  () => Boolean(searchQuery.value.trim() || statusFilter.value || typeFilter.value)
);

const clearFilters = () => {
  searchQuery.value = '';
  statusFilter.value = '';
  typeFilter.value = '';
};

const filteredRooms = computed(() => {
  const query = searchQuery.value.toLowerCase().trim();

  return rooms.value.filter((room) => {
    const isPublicStatus = room.status === 'disponible' || room.status === 'ocupada';
    if (!isPublicStatus) return false;

    const matchesStatus = !statusFilter.value || room.status === statusFilter.value;
    const matchesType = !typeFilter.value || room.type === typeFilter.value;
    const matchesQuery =
      !query ||
      room.room_number?.toLowerCase().includes(query) ||
      room.type?.toLowerCase().includes(query) ||
      (room.description && room.description.toLowerCase().includes(query)) ||
      (Array.isArray(room.amenities) &&
        room.amenities.some((a) => a.toLowerCase().includes(query)));

    return matchesStatus && matchesType && matchesQuery;
  });
});

// Paginación de 10 resultados por página
const totalPages = computed(() =>
  Math.max(1, Math.ceil(filteredRooms.value.length / ITEMS_PER_PAGE))
);

const paginatedRooms = computed(() => {
  const start = (currentPage.value - 1) * ITEMS_PER_PAGE;
  return filteredRooms.value.slice(start, start + ITEMS_PER_PAGE);
});

const rangeStart = computed(() =>
  filteredRooms.value.length === 0 ? 0 : (currentPage.value - 1) * ITEMS_PER_PAGE + 1
);

const rangeEnd = computed(() =>
  Math.min(currentPage.value * ITEMS_PER_PAGE, filteredRooms.value.length)
);

const scrollToTop = () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
};

const goToPage = (page) => {
  if (page >= 1 && page <= totalPages.value && page !== currentPage.value) {
    currentPage.value = page;
    scrollToTop();
  }
};

const prevPage = () => {
  if (currentPage.value > 1) {
    currentPage.value -= 1;
    scrollToTop();
  }
};

const nextPage = () => {
  if (currentPage.value < totalPages.value) {
    currentPage.value += 1;
    scrollToTop();
  }
};

watch([searchQuery, statusFilter, typeFilter], () => {
  currentPage.value = 1;
});

const loadRooms = async () => {
  isLoading.value = true;
  errorMessage.value = '';
  try {
    const data = await fetchRooms();
    rooms.value = Array.isArray(data) ? data : [];
  } catch (error) {
    console.error('Error al cargar habitaciones:', error);
    errorMessage.value =
      error?.response?.data?.detail || 'No se pudieron obtener las habitaciones en este momento.';
  } finally {
    isLoading.value = false;
  }
};

onMounted(() => {
  loadRooms();
});
</script>

<template>
  <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
    <!-- Encabezado -->
    <div class="mb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
      <div>
        <h1 class="text-2xl sm:text-3xl font-extrabold text-slate-900">
          Nuestras Habitaciones
        </h1>
        <p class="text-sm text-slate-500 mt-1">
          Encuentra el espacio ideal para tu estadía.
        </p>
      </div>

      <p v-if="!isLoading && !errorMessage" class="text-xs font-medium text-slate-500">
        <template v-if="filteredRooms.length > 0">
          Mostrando
          <strong class="text-slate-700">{{ rangeStart }}–{{ rangeEnd }}</strong>
          de
          <strong class="text-slate-700">{{ filteredRooms.length }}</strong>
          {{ filteredRooms.length === 1 ? 'habitación' : 'habitaciones' }}
        </template>
        <template v-else>
          0 habitaciones encontradas
        </template>
      </p>
    </div>

    <!-- Barra de filtros -->
    <div
      class="mb-8 rounded-2xl bg-white border border-slate-200/80 p-4 shadow-sm flex flex-col md:flex-row gap-3"
    >
      <!-- Búsqueda -->
      <div class="relative flex-1">
        <i
          class="fa-solid fa-magnifying-glass absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-sm"
        ></i>
        <input
          v-model="searchQuery"
          type="text"
          placeholder="Buscar por número, tipo, descripción o amenidad..."
          class="w-full rounded-xl border border-slate-300 pl-10 pr-4 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-200"
        />
      </div>

      <!-- Filtro por tipo -->
      <select
        v-model="typeFilter"
        class="rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-700 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-200 md:w-48"
      >
        <option value="">Todos los tipos</option>
        <option v-for="t in availableTypes" :key="t" :value="t">
          {{ t }}
        </option>
      </select>

      <!-- Filtro por estado -->
      <select
        v-model="statusFilter"
        class="rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-700 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-200 md:w-48"
      >
        <option value="">Todos los estados</option>
        <option v-for="st in roomStatuses" :key="st.value" :value="st.value">
          {{ st.label }}
        </option>
      </select>

      <!-- Limpiar filtros -->
      <button
        v-if="hasActiveFilters"
        type="button"
        @click="clearFilters"
        class="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-100 hover:text-slate-800 transition-colors cursor-pointer"
      >
        <i class="fa-solid fa-xmark text-xs"></i>
        <span>Limpiar</span>
      </button>
    </div>

    <!-- Estado: Cargando -->
    <div
      v-if="isLoading"
      class="flex flex-col items-center justify-center py-24 text-slate-500 bg-white rounded-2xl border border-slate-100 shadow-sm"
    >
      <i class="fa-solid fa-circle-notch fa-spin text-3xl text-sky-600 mb-3"></i>
      <p class="text-sm font-medium">Cargando habitaciones...</p>
    </div>

    <!-- Estado: Error -->
    <div
      v-else-if="errorMessage"
      class="rounded-2xl bg-white border border-rose-100 p-12 text-center shadow-sm"
    >
      <div
        class="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-rose-50 text-rose-500 text-xl"
      >
        <i class="fa-solid fa-triangle-exclamation"></i>
      </div>
      <h2 class="text-base font-bold text-slate-800">No se pudieron cargar las habitaciones</h2>
      <p class="text-sm text-slate-500 mt-1">{{ errorMessage }}</p>
      <button
        type="button"
        @click="loadRooms"
        class="mt-5 inline-flex items-center gap-2 rounded-xl bg-sky-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-sky-700 transition-colors cursor-pointer"
      >
        <i class="fa-solid fa-rotate-right text-xs"></i>
        <span>Reintentar</span>
      </button>
    </div>

    <!-- Estado: Sin resultados -->
    <div
      v-else-if="filteredRooms.length === 0"
      class="rounded-2xl bg-white border border-slate-200/80 p-12 text-center shadow-sm"
    >
      <div
        class="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-slate-100 text-slate-400 text-2xl"
      >
        <i class="fa-solid fa-bed"></i>
      </div>
      <h2 class="text-base font-bold text-slate-800">No hay habitaciones para mostrar</h2>
      <p class="text-sm text-slate-500 mt-1">
        {{
          hasActiveFilters
            ? 'Intenta ajustar o limpiar los filtros de búsqueda.'
            : 'Pronto publicaremos nuevas habitaciones disponibles.'
        }}
      </p>
      <button
        v-if="hasActiveFilters"
        type="button"
        @click="clearFilters"
        class="mt-5 inline-flex items-center gap-2 rounded-xl bg-sky-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-sky-700 transition-colors cursor-pointer"
      >
        <i class="fa-solid fa-filter-circle-xmark text-xs"></i>
        <span>Limpiar filtros</span>
      </button>
    </div>

    <!-- Listado de habitaciones (tarjetas horizontales / laterales, máx. 10 por página) -->
    <div v-else>
      <div class="space-y-4">
      <router-link
        v-for="room in paginatedRooms"
        :key="room.id"
        :to="{ name: 'room-detail', params: { room_id: room.id } }"
        class="group flex flex-col sm:flex-row rounded-2xl bg-white border border-slate-200/80 shadow-sm hover:shadow-md hover:border-sky-200 transition-all duration-200 overflow-hidden cursor-pointer"
      >
        <!-- Imagen lateral -->
        <div
          class="relative h-48 sm:h-auto sm:min-h-44 sm:w-64 md:w-72 shrink-0 bg-slate-100 overflow-hidden"
        >
          <img
            v-if="room.images && room.images.length > 0"
            :src="getImageUrl(room.images[0])"
            :alt="`Habitación ${room.room_number} - ${room.type}`"
            class="h-full w-full sm:absolute sm:inset-0 object-cover group-hover:scale-105 transition-transform duration-300"
          />
          <div
            v-else
            class="h-full w-full sm:absolute sm:inset-0 flex flex-col items-center justify-center text-slate-400 gap-1.5"
          >
            <i class="fa-solid fa-bed text-3xl"></i>
            <span class="text-xs">Sin imagen</span>
          </div>

          <!-- Cantidad de fotos si tiene más de 1 -->
          <span
            v-if="room.images && room.images.length > 1"
            class="absolute bottom-2.5 left-2.5 inline-flex items-center gap-1 rounded-full bg-slate-900/75 px-2.5 py-0.5 text-[11px] font-medium text-white"
          >
            <i class="fa-regular fa-images text-[10px]"></i>
            {{ room.images.length }}
          </span>
        </div>

        <!-- Información central -->
        <div class="flex flex-col justify-between grow p-5 gap-3">
          <div>
            <!-- Tipo + Estado -->
            <div class="flex flex-wrap items-center gap-2 mb-1.5">
              <span class="text-xs font-bold uppercase tracking-wider text-sky-600">
                {{ room.type }}
              </span>
              <span
                class="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold"
                :class="getStatusInfo(room.status).badge"
              >
                <span class="h-1.5 w-1.5 rounded-full" :class="getStatusInfo(room.status).dot"></span>
                {{ getStatusInfo(room.status).label }}
              </span>
            </div>

            <!-- Título -->
            <h2
              class="text-lg sm:text-xl font-extrabold text-slate-900 group-hover:text-sky-700 transition-colors"
            >
              Habitación #{{ room.room_number }}
            </h2>

            <!-- Descripción -->
            <p class="mt-1.5 text-sm text-slate-500 line-clamp-2 leading-relaxed">
              {{
                room.description ||
                'Habitación equipada para brindarte una estadía cómoda y placentera.'
              }}
            </p>
          </div>

          <!-- Capacidad y Amenidades -->
          <div class="flex flex-wrap items-center gap-2 pt-1">
            <span
              class="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700"
            >
              <i class="fa-solid fa-user-group text-sky-600 text-[11px]"></i>
              {{ room.capacity }} {{ room.capacity === 1 ? 'persona' : 'personas' }}
            </span>

            <template v-if="Array.isArray(room.amenities) && room.amenities.length > 0">
              <span
                v-for="(amenity, idx) in room.amenities.slice(0, 4)"
                :key="idx"
                class="inline-flex items-center gap-1 rounded-lg bg-sky-50 border border-sky-100 px-2.5 py-1 text-xs font-medium text-sky-800"
              >
                <i class="fa-solid fa-check text-sky-500 text-[10px]"></i>
                {{ amenity }}
              </span>
              <span
                v-if="room.amenities.length > 4"
                class="text-xs font-medium text-slate-400 px-1"
              >
                +{{ room.amenities.length - 4 }} más
              </span>
            </template>
          </div>
        </div>

        <!-- Panel derecho: Precio y acción -->
        <div
          class="flex sm:flex-col items-center sm:items-end justify-between gap-3 border-t sm:border-t-0 sm:border-l border-slate-100 bg-slate-50/50 px-5 py-4 sm:py-5 sm:w-52 shrink-0"
        >
          <div class="sm:text-right sm:py-5">
            <div class="flex items-baseline gap-1 sm:justify-end flex-wrap">
              <span class="text-xl font-extrabold text-slate-900">
                {{ formatCurrency(room.price_per_night) }}
              </span>
              <span class="text-xs text-slate-500 whitespace-nowrap">/ noche</span>
            </div>
          </div>

          <span
            class="hidden sm:inline-flex items-center gap-1.5 rounded-xl bg-sky-600 px-4 py-2 text-xs sm:text-sm font-semibold text-white shadow-xs group-hover:bg-sky-700 transition-colors whitespace-nowrap"
          >
            <span>Ver detalles</span>
            <i class="fa-solid fa-arrow-right text-[11px]"></i>
          </span>
        </div>
      </router-link>
      </div>

      <!-- Paginación (tandas de 10 resultados) -->
      <div
        v-if="totalPages > 1"
        class="mt-8 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-slate-200 pt-6"
      >
        <p class="text-xs font-medium text-slate-500">
          Página <strong class="text-slate-700">{{ currentPage }}</strong> de
          <strong class="text-slate-700">{{ totalPages }}</strong>
        </p>

        <div class="flex items-center gap-2">
          <button
            type="button"
            @click="prevPage"
            :disabled="currentPage === 1"
            class="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-semibold text-slate-700 shadow-xs hover:bg-slate-50 hover:text-sky-600 disabled:opacity-45 disabled:hover:bg-white disabled:hover:text-slate-700 disabled:cursor-not-allowed transition-colors cursor-pointer"
          >
            <i class="fa-solid fa-chevron-left text-xs"></i>
            <span>Anterior</span>
          </button>

          <div class="hidden sm:flex items-center gap-1.5">
            <button
              v-for="page in totalPages"
              :key="page"
              type="button"
              @click="goToPage(page)"
              class="h-9 min-w-9 rounded-xl px-3 text-sm font-semibold transition-colors cursor-pointer"
              :class="
                currentPage === page
                  ? 'bg-sky-600 text-white shadow-xs'
                  : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 hover:text-sky-600'
              "
            >
              {{ page }}
            </button>
          </div>

          <button
            type="button"
            @click="nextPage"
            :disabled="currentPage === totalPages"
            class="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-semibold text-slate-700 shadow-xs hover:bg-slate-50 hover:text-sky-600 disabled:opacity-45 disabled:hover:bg-white disabled:hover:text-slate-700 disabled:cursor-not-allowed transition-colors cursor-pointer"
          >
            <span>Siguiente</span>
            <i class="fa-solid fa-chevron-right text-xs"></i>
          </button>
        </div>
      </div>
    </div>
  </div>
</template>