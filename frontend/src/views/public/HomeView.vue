<script setup>
import { ref, computed, onMounted } from 'vue';
import { fetchRooms } from '../../services/roomService';
import { fetchConfig } from '../../services/configService';

const backendUrl = import.meta.env.VITE_BACKEND_URL || 'http://127.0.0.1:8000';

const MAX_HOME_ROOMS = 10;
const PAGE_SIZE = 5;

const site = ref({});
const rooms = ref([]);
const isLoading = ref(true);
const errorMessage = ref('');
const currentPage = ref(0);

const roomStatuses = {
  disponible: {
    label: 'Disponible',
    badge: 'bg-emerald-100 text-emerald-700 border-emerald-200',
  },
  ocupada: {
    label: 'Ocupada',
    badge: 'bg-amber-100 text-amber-700 border-amber-200',
  },
  mantenimiento: {
    label: 'Mantenimiento',
    badge: 'bg-rose-100 text-rose-700 border-rose-200',
  },
};

const getStatusInfo = (status) => {
  return (
    roomStatuses[status] || {
      label: status || 'Sin estado',
      badge: 'bg-slate-100 text-slate-700 border-slate-200',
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

// Divide las hasta 10 habitaciones en series de 5 para el carrusel de escritorio (lg+)
const roomPages = computed(() => {
  const pages = [];
  for (let i = 0; i < rooms.value.length; i += PAGE_SIZE) {
    pages.push(rooms.value.slice(i, i + PAGE_SIZE));
  }
  return pages;
});

const totalPages = computed(() => roomPages.value.length);
const canGoPrev = computed(() => currentPage.value > 0);
const canGoNext = computed(() => currentPage.value < totalPages.value - 1);

const nextPage = () => {
  if (canGoNext.value) {
    currentPage.value += 1;
  }
};

const prevPage = () => {
  if (canGoPrev.value) {
    currentPage.value -= 1;
  }
};

const goToPage = (pageIndex) => {
  if (pageIndex >= 0 && pageIndex < totalPages.value) {
    currentPage.value = pageIndex;
  }
};

const loadHomeData = async () => {
  isLoading.value = true;
  errorMessage.value = '';
  try {
    const [roomsResult, configResult] = await Promise.allSettled([
      fetchRooms({ skip: 0, limit: MAX_HOME_ROOMS }),
      fetchConfig(),
    ]);

    if (roomsResult.status === 'fulfilled') {
      const data = Array.isArray(roomsResult.value) ? roomsResult.value : [];
      rooms.value = data.slice(0, MAX_HOME_ROOMS);
      currentPage.value = 0;
    } else {
      throw roomsResult.reason;
    }

    if (configResult.status === 'fulfilled' && configResult.value) {
      site.value = configResult.value;
    }
  } catch (error) {
    console.error('Error al cargar habitaciones de inicio:', error);
    errorMessage.value =
      error?.response?.data?.detail || 'No se pudieron cargar las habitaciones en este momento.';
  } finally {
    isLoading.value = false;
  }
};

onMounted(() => {
  loadHomeData();
});
</script>

<template>
  <div>
    <!-- HERO -->
    <section class="bg-gradient-to-br from-slate-900 via-slate-800 to-sky-900 text-white">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
        <div class="max-w-2xl">
          <h1 class="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight leading-tight">
            Descansa con el mejor confort en cada estadía
          </h1>
          <p class="mt-4 text-slate-300 text-sm sm:text-base leading-relaxed">
            Explora nuestras habitaciones diseñadas para brindarte tranquilidad, comodidad y la mejor experiencia.
          </p>
        </div>
      </div>
    </section>

    <!-- SECCIÓN CARRUSEL DE HABITACIONES -->
    <section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <!-- Encabezado de sección -->
      <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
        <div>
          <h2 class="text-2xl sm:text-3xl font-bold text-slate-800">
            Descubre nuestras habitaciones destacadas.
          </h2>
          <p class="text-sm text-slate-500 mt-1">
            Una para cada necesidad.
          </p>
        </div>
      </div>

      <!-- Estado: Cargando -->
      <div
        v-if="isLoading"
        class="flex flex-col items-center justify-center py-20 text-slate-500 bg-white rounded-2xl border border-slate-100 shadow-sm"
      >
        <i class="fa-solid fa-circle-notch fa-spin text-3xl text-sky-600 mb-3"></i>
        <p class="text-sm font-medium">Cargando habitaciones...</p>
      </div>

      <!-- Estado: Error -->
      <div
        v-else-if="errorMessage"
        class="rounded-2xl bg-white border border-rose-100 p-10 text-center shadow-sm"
      >
        <div
          class="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-rose-50 text-rose-500 text-xl"
        >
          <i class="fa-solid fa-triangle-exclamation"></i>
        </div>
        <h3 class="text-base font-bold text-slate-800">Ocurrió un problema</h3>
        <p class="text-sm text-slate-500 mt-1">{{ errorMessage }}</p>
        <button
          type="button"
          @click="loadHomeData"
          class="mt-4 inline-flex items-center gap-2 rounded-xl bg-sky-600 px-4 py-2 text-sm font-semibold text-white hover:bg-sky-700 transition-colors cursor-pointer"
        >
          <i class="fa-solid fa-rotate-right"></i>
          <span>Reintentar</span>
        </button>
      </div>

      <!-- Estado: Vacío -->
      <div
        v-else-if="rooms.length === 0"
        class="rounded-2xl bg-white border border-slate-100 p-12 text-center shadow-sm"
      >
        <div
          class="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-slate-100 text-slate-400 text-2xl"
        >
          <i class="fa-solid fa-bed"></i>
        </div>
        <h3 class="text-base font-bold text-slate-800">No hay habitaciones disponibles</h3>
        <p class="text-sm text-slate-500 mt-1">
          Pronto publicaremos nuevas opciones para tu estadía.
        </p>
      </div>

      <div v-else>
        <!-- VISTA MÓVIL / TABLET (< lg): deslizamiento táctil suave sin botones ni snap -->
        <div
          class="lg:hidden flex flex-nowrap gap-4 overflow-x-auto touch-pan-x py-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          <router-link
            v-for="room in rooms"
            :key="`mobile-${room.id}`"
            :to="{ name: 'room-detail', params: { room_id: room.id } }"
            class="group shrink-0 w-[74%] sm:w-[46%] md:w-[31%] flex flex-col rounded-2xl bg-white border border-slate-200/80 shadow-sm active:scale-[0.99] transition-transform duration-150 overflow-hidden cursor-pointer"
          >
            <!-- Imagen -->
            <div class="relative h-40 w-full bg-slate-100 overflow-hidden">
              <img
                v-if="room.images && room.images.length > 0"
                :src="getImageUrl(room.images[0])"
                :alt="`Habitación ${room.room_number} - ${room.type}`"
                class="h-full w-full object-cover"
              />
              <div
                v-else
                class="h-full w-full flex flex-col items-center justify-center text-slate-400 gap-1"
              >
                <i class="fa-solid fa-bed text-2xl"></i>
                <span class="text-xs">Sin imagen</span>
              </div>

              <!-- Badge Estado -->
              <span
                class="absolute top-2.5 right-2.5 inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-semibold capitalize shadow-xs"
                :class="getStatusInfo(room.status).badge"
              >
                {{ getStatusInfo(room.status).label }}
              </span>
            </div>

            <!-- Contenido -->
            <div class="flex flex-col grow p-4">
              <div class="flex items-center justify-between gap-2 mb-1">
                <span class="text-xs font-semibold uppercase tracking-wide text-sky-600">
                  {{ room.type }}
                </span>
                <span class="text-xs text-slate-500 inline-flex items-center gap-1">
                  <i class="fa-solid fa-user-group text-[11px] text-slate-400"></i>
                  {{ room.capacity }}
                </span>
              </div>

              <h3 class="text-base font-bold text-slate-800">
                Habitación #{{ room.room_number }}
              </h3>

              <p class="mt-1 text-xs text-slate-500 line-clamp-2 grow">
                {{ room.description || 'Habitación equipada para una estancia cómoda y placentera.' }}
              </p>

              <div class="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                <div class="flex items-baseline gap-1 flex-wrap">
                  <p class="text-sm font-extrabold text-slate-900">
                    {{ formatCurrency(room.price_per_night) }}
                  </p>
                  <span class="text-[11px] text-slate-400 whitespace-nowrap">/ noche</span>
                </div>
              </div>
            </div>
          </router-link>
        </div>

        <!-- VISTA ESCRITORIO (lg+): carrusel paginado en series exactas de 5 -->
        <div class="hidden lg:block">
          <div class="relative">
            <!-- Flecha izquierda flotante: aparece al avanzar para volver a las 5 anteriores -->
            <button
              v-if="canGoPrev"
              type="button"
              @click="prevPage"
              aria-label="Ver las 5 habitaciones anteriores"
              title="Ver las 5 habitaciones anteriores"
              class="absolute -left-5 top-1/2 -translate-y-1/2 z-20 flex h-11 w-11 items-center justify-center rounded-full bg-white border border-slate-200 text-slate-700 shadow-lg hover:bg-sky-600 hover:text-white hover:border-sky-600 transition-all cursor-pointer"
            >
              <i class="fa-solid fa-chevron-left"></i>
            </button>

            <!-- Pista deslizante por páginas de 5 -->
            <div class="w-full overflow-hidden">
              <div
                class="flex items-start transition-transform duration-500 ease-in-out"
                :style="{ transform: `translateX(-${currentPage * 100}%)` }"
              >
                <div
                  v-for="(pageRooms, pageIndex) in roomPages"
                  :key="pageIndex"
                  class="w-full shrink-0 grid grid-cols-5 content-start gap-4 py-1"
                >
                  <router-link
                    v-for="room in pageRooms"
                    :key="`desktop-${room.id}`"
                    :to="{ name: 'room-detail', params: { room_id: room.id } }"
                    class="group flex flex-col rounded-2xl bg-white border border-slate-200/80 shadow-sm hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 overflow-hidden cursor-pointer"
                  >
                    <!-- Imagen -->
                    <div class="relative h-40 w-full bg-slate-100 overflow-hidden">
                      <img
                        v-if="room.images && room.images.length > 0"
                        :src="getImageUrl(room.images[0])"
                        :alt="`Habitación ${room.room_number} - ${room.type}`"
                        class="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                      <div
                        v-else
                        class="h-full w-full flex flex-col items-center justify-center text-slate-400 gap-1"
                      >
                        <i class="fa-solid fa-bed text-2xl"></i>
                        <span class="text-xs">Sin imagen</span>
                      </div>

                      <!-- Badge Estado -->
                      <span
                        class="absolute top-2.5 right-2.5 inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-semibold capitalize shadow-xs"
                        :class="getStatusInfo(room.status).badge"
                      >
                        {{ getStatusInfo(room.status).label }}
                      </span>
                    </div>

                    <!-- Contenido -->
                    <div class="flex flex-col grow p-4">
                      <div class="flex items-center justify-between gap-2 mb-1">
                        <span class="text-xs font-semibold uppercase tracking-wide text-sky-600">
                          {{ room.type }}
                        </span>
                        <span class="text-xs text-slate-500 inline-flex items-center gap-1">
                          <i class="fa-solid fa-user-group text-[11px] text-slate-400"></i>
                          {{ room.capacity }}
                        </span>
                      </div>

                      <h3 class="text-base font-bold text-slate-800">
                        Habitación #{{ room.room_number }}
                      </h3>

                      <p class="mt-1 text-xs text-slate-500 line-clamp-2 grow">
                        {{ room.description || 'Habitación equipada para una estancia cómoda y placentera.' }}
                      </p>

                      <div class="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                        <div class="flex items-baseline gap-1 flex-wrap">
                          <p class="text-sm font-extrabold text-slate-900">
                            {{ formatCurrency(room.price_per_night) }}
                          </p>
                          <span class="text-[11px] text-slate-400 whitespace-nowrap">/ noche</span>
                        </div>

                        <span
                          class="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1.5 text-xs font-semibold text-slate-700 group-hover:bg-sky-600 group-hover:text-white transition-colors"
                        >
                          <span>Ver</span>
                          <i class="fa-solid fa-arrow-right text-[10px]"></i>
                        </span>
                      </div>
                    </div>
                  </router-link>
                </div>
              </div>
            </div>

            <!-- Flecha derecha flotante: avanza directamente a las siguientes 5 habitaciones -->
            <button
              v-if="canGoNext"
              type="button"
              @click="nextPage"
              aria-label="Ver las siguientes 5 habitaciones"
              title="Ver las siguientes 5 habitaciones"
              class="absolute -right-5 top-1/2 -translate-y-1/2 z-20 flex h-11 w-11 items-center justify-center rounded-full bg-white border border-slate-200 text-slate-700 shadow-lg hover:bg-sky-600 hover:text-white hover:border-sky-600 transition-all cursor-pointer"
            >
              <i class="fa-solid fa-chevron-right"></i>
            </button>
          </div>

          <!-- Indicadores de serie de 5 -->
          <div v-if="totalPages > 1" class="mt-6 flex items-center justify-center gap-2">
            <button
              v-for="(_, index) in roomPages"
              :key="index"
              type="button"
              @click="goToPage(index)"
              :aria-label="`Ir al grupo ${index + 1} de habitaciones`"
              class="h-2.5 rounded-full transition-all cursor-pointer"
              :class="
                currentPage === index
                  ? 'w-8 bg-sky-600'
                  : 'w-2.5 bg-slate-300 hover:bg-slate-400'
              "
            ></button>
          </div>
        </div>
      </div>

      <!-- Botón "Cargar más habitaciones" -> redirige a vista pública de rooms -->
      <div class="mt-10 flex justify-center">
        <router-link
          :to="{ name: 'rooms' }"
          class="inline-flex items-center gap-2.5 rounded-xl bg-sky-600 px-6 py-3 text-sm font-semibold text-white shadow-md hover:bg-sky-700 transition-colors"
        >
          <span>Cargar más habitaciones</span>
          <i class="fa-solid fa-arrow-right text-xs"></i>
        </router-link>
      </div>
    </section>
  </div>
</template>
