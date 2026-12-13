<script setup>
import { ref, computed, watch, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { fetchRoombyId } from '../../services/roomService';
import { fetchConfig } from '../../services/configService';

const route = useRoute();
const router = useRouter();
const backendUrl = import.meta.env.VITE_BACKEND_URL || 'http://127.0.0.1:8000';

const room = ref(null);
const site = ref({});
const isLoading = ref(true);
const errorMessage = ref('');
const activeImageIndex = ref(0);

const roomStatuses = {
  disponible: {
    label: 'Disponible',
    badge: 'bg-emerald-100 text-emerald-700 border-emerald-200',
    dot: 'bg-emerald-500',
  },
  ocupada: {
    label: 'Ocupada',
    badge: 'bg-amber-100 text-amber-700 border-amber-200',
    dot: 'bg-amber-500',
  },
  mantenimiento: {
    label: 'Mantenimiento',
    badge: 'bg-rose-100 text-rose-700 border-rose-200',
    dot: 'bg-rose-500',
  },
};

const getStatusInfo = (status) => {
  return (
    roomStatuses[status] || {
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

const images = computed(() => (Array.isArray(room.value?.images) ? room.value.images : []));
const amenities = computed(() => (Array.isArray(room.value?.amenities) ? room.value.amenities : []));
const activeImage = computed(() => images.value[activeImageIndex.value] || '');

const prevImage = () => {
  if (images.value.length <= 1) return;
  activeImageIndex.value =
    (activeImageIndex.value - 1 + images.value.length) % images.value.length;
};

const nextImage = () => {
  if (images.value.length <= 1) return;
  activeImageIndex.value = (activeImageIndex.value + 1) % images.value.length;
};

const selectImage = (index) => {
  activeImageIndex.value = index;
};

const goBack = () => {
  if (window.history.length > 1) {
    router.back();
  } else {
    router.push({ name: 'rooms' });
  }
};

const loadRoomDetail = async (roomId) => {
  isLoading.value = true;
  errorMessage.value = '';
  room.value = null;
  activeImageIndex.value = 0;

  try {
    const [roomResult, configResult] = await Promise.allSettled([
      fetchRoombyId(roomId),
      fetchConfig(),
    ]);

    if (roomResult.status === 'fulfilled' && roomResult.value) {
      room.value = roomResult.value;
    } else {
      throw roomResult.reason;
    }

    if (configResult.status === 'fulfilled' && configResult.value) {
      site.value = configResult.value;
    }
  } catch (error) {
    console.error('Error al cargar detalle de habitación:', error);
    errorMessage.value =
      error?.response?.data?.detail || 'No se pudo encontrar la habitación solicitada.';
  } finally {
    isLoading.value = false;
  }
};

onMounted(() => {
  loadRoomDetail(route.params.room_id);
});

watch(
  () => route.params.room_id,
  (newId) => {
    if (newId) {
      loadRoomDetail(newId);
    }
  }
);
</script>

<template>
  <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
    <!-- Barra superior: Volver + Breadcrumb -->
    <div class="mb-6 flex flex-wrap items-center justify-between gap-3">
      <button
        type="button"
        @click="goBack"
        class="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-semibold text-slate-700 shadow-xs hover:bg-slate-50 hover:text-sky-600 transition-colors cursor-pointer"
      >
        <i class="fa-solid fa-arrow-left text-xs"></i>
        <span>Volver</span>
      </button>

      <nav class="flex items-center gap-2 text-xs text-slate-500">
        <router-link :to="{ name: 'home' }" class="hover:text-sky-600 transition-colors">
          Inicio
        </router-link>
        <i class="fa-solid fa-chevron-right text-[10px] text-slate-400"></i>
        <router-link :to="{ name: 'rooms' }" class="hover:text-sky-600 transition-colors">
          Habitaciones
        </router-link>
        <template v-if="room">
          <i class="fa-solid fa-chevron-right text-[10px] text-slate-400"></i>
          <span class="font-semibold text-slate-700">Habitación #{{ room.room_number }}</span>
        </template>
      </nav>
    </div>

    <!-- Estado: Cargando -->
    <div
      v-if="isLoading"
      class="flex flex-col items-center justify-center py-24 text-slate-500 bg-white rounded-2xl border border-slate-100 shadow-sm"
    >
      <i class="fa-solid fa-circle-notch fa-spin text-3xl text-sky-600 mb-3"></i>
      <p class="text-sm font-medium">Cargando detalles de la habitación...</p>
    </div>

    <!-- Estado: Error / No encontrada -->
    <div
      v-else-if="errorMessage || !room"
      class="rounded-2xl bg-white border border-rose-100 p-12 text-center shadow-sm"
    >
      <div
        class="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-rose-50 text-rose-500 text-2xl"
      >
        <i class="fa-solid fa-door-closed"></i>
      </div>
      <h2 class="text-lg font-bold text-slate-800">Habitación no disponible</h2>
      <p class="text-sm text-slate-500 mt-1 max-w-md mx-auto">
        {{ errorMessage || 'No pudimos cargar la información de esta habitación.' }}
      </p>
      <div class="mt-6 flex flex-wrap items-center justify-center gap-3">
        <router-link
          :to="{ name: 'home' }"
          class="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
        >
          <i class="fa-solid fa-house text-xs"></i>
          <span>Ir al inicio</span>
        </router-link>
        <router-link
          :to="{ name: 'rooms' }"
          class="inline-flex items-center gap-2 rounded-xl bg-sky-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-sky-700 transition-colors"
        >
          <i class="fa-solid fa-bed text-xs"></i>
          <span>Ver todas las habitaciones</span>
        </router-link>
      </div>
    </div>

    <!-- Contenido principal del detalle (contenedor unificado) -->
    <div
      v-else
      class="rounded-2xl bg-white border border-slate-200/80 shadow-sm overflow-hidden grid grid-cols-1 lg:grid-cols-12"
    >
      <!-- Columna izquierda: Galería + Descripción + Amenidades -->
      <div class="lg:col-span-8">
        <!-- Galería de imágenes -->
        <div>
          <div class="relative aspect-[16/10] w-full bg-slate-100 overflow-hidden">
            <img
              v-if="activeImage"
              :src="getImageUrl(activeImage)"
              :alt="`Habitación ${room.room_number} - Imagen ${activeImageIndex + 1}`"
              class="h-full w-full object-cover"
            />
            <div
              v-else
              class="h-full w-full flex flex-col items-center justify-center text-slate-400 gap-2"
            >
              <i class="fa-solid fa-bed text-4xl"></i>
              <span class="text-sm">Sin fotografías disponibles</span>
            </div>

            <!-- Contador de fotos -->
            <span
              v-if="images.length > 1"
              class="absolute bottom-4 right-4 rounded-full bg-slate-900/75 px-3 py-1 text-xs font-medium text-white"
            >
              {{ activeImageIndex + 1 }} / {{ images.length }}
            </span>

            <!-- Flechas de galería -->
            <template v-if="images.length > 1">
              <button
                type="button"
                @click="prevImage"
                aria-label="Imagen anterior"
                class="absolute left-3 top-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-slate-800 shadow-md hover:bg-sky-600 hover:text-white transition-colors cursor-pointer"
              >
                <i class="fa-solid fa-chevron-left text-sm"></i>
              </button>
              <button
                type="button"
                @click="nextImage"
                aria-label="Imagen siguiente"
                class="absolute right-3 top-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-slate-800 shadow-md hover:bg-sky-600 hover:text-white transition-colors cursor-pointer"
              >
                <i class="fa-solid fa-chevron-right text-sm"></i>
              </button>
            </template>
          </div>

          <!-- Miniaturas -->
          <div
            v-if="images.length > 1"
            class="flex items-center gap-2.5 overflow-x-auto p-3 bg-slate-50"
          >
            <button
              v-for="(img, idx) in images"
              :key="idx"
              type="button"
              @click="selectImage(idx)"
              class="relative h-16 w-24 shrink-0 rounded-lg overflow-hidden border-2 transition-all cursor-pointer"
              :class="
                activeImageIndex === idx
                  ? 'border-sky-600 ring-2 ring-sky-200'
                  : 'border-transparent opacity-70 hover:opacity-100'
              "
            >
              <img
                :src="getImageUrl(img)"
                :alt="`Miniatura ${idx + 1}`"
                class="h-full w-full object-cover"
              />
            </button>
          </div>
        </div>

        <!-- Información y Descripción -->
        <div class="p-6 space-y-5">
          <div>
            <h1 class="mt-1 text-2xl sm:text-3xl font-extrabold text-slate-900">
              Habitación #{{ room.room_number }}
            </h1>
          </div>

          <!-- Datos rápidos -->
          <div class="flex flex-wrap items-center gap-3 pt-1">
            <!-- Estado -->
            <span
              class="inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-sm font-semibold capitalize"
              :class="getStatusInfo(room.status).badge"
            >
              <span class="h-2 w-2 rounded-full" :class="getStatusInfo(room.status).dot"></span>
              {{ getStatusInfo(room.status).label }}
            </span>
            <div
              class="inline-flex items-center gap-2 rounded-xl bg-slate-50 border border-slate-200/70 px-3.5 py-2 text-sm text-slate-700"
            >
              <i class="fa-solid fa-user-group text-sky-600"></i>
              <span>
                Capacidad:
                <strong>{{ room.capacity }} {{ room.capacity === 1 ? 'persona' : 'personas' }}</strong>
              </span>
            </div>

            <div
              class="inline-flex items-center gap-2 rounded-xl bg-slate-50 border border-slate-200/70 px-3.5 py-2 text-sm text-slate-700"
            >
              <i class="fa-solid fa-bed text-sky-600"></i>
              <span>
                Tipo: <strong>{{ room.type }}</strong>
              </span>
            </div>
          </div>

          <!-- Descripción -->
          <div>
            <h2 class="text-base font-bold text-slate-800 mb-2">Descripción</h2>
            <p class="text-sm text-slate-600 leading-relaxed whitespace-pre-line">
              {{
                room.description ||
                'Habitación diseñada para ofrecerte el máximo descanso, confort y tranquilidad durante tu estadía.'
              }}
            </p>
          </div>

          <!-- Amenidades -->
          <div>
            <h2 class="text-base font-bold text-slate-800 mb-3">Amenidades y servicios</h2>
            <div v-if="amenities.length > 0" class="flex flex-wrap gap-2.5">
              <span
                v-for="(item, idx) in amenities"
                :key="idx"
                class="inline-flex items-center gap-2 rounded-xl bg-sky-50 border border-sky-100 px-3.5 py-2 text-xs sm:text-sm font-medium text-sky-800"
              >
                <i class="fa-solid fa-check text-sky-600 text-xs"></i>
                <span>{{ item }}</span>
              </span>
            </div>
            <p v-else class="text-sm text-slate-400">
              No se especificaron amenidades adicionales para esta habitación.
            </p>
          </div>
        </div>
      </div>

      <!-- Columna derecha: Resumen de tarifa e información de estadía -->
      <aside class="lg:col-span-4 border-t lg:border-t-0 lg:border-l border-slate-200/80 bg-slate-50/40">
        <div class="p-6 space-y-5 lg:sticky lg:top-10">
          <!-- Precio -->
          <div>
            <p class="text-xs font-semibold uppercase tracking-wide text-slate-400">
              Tarifa por noche
            </p>
            <div class="mt-1 flex items-baseline gap-1.5 flex-wrap">
              <span class="text-3xl font-extrabold text-slate-900">
                {{ formatCurrency(room.price_per_night) }}
              </span>
            </div>
          </div>

          <!-- Acciones -->
          <div class="space-y-2.5 pt-1">
            <button
              type="button"
              class="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-300 bg-slate-50 px-5 py-3 text-sm font-semibold text-slate-700 hover:border-sky-500 hover:bg-sky-50 hover:text-sky-700 transition-colors cursor-pointer"
            >
              <i class="fa-regular fa-calendar"></i>
              <span>Seleccionar fechas</span>
            </button>

            <button
              type="button"
              :disabled="room.status !== 'disponible'"
              class="flex w-full items-center justify-center gap-2 rounded-xl bg-sky-600 px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-sky-700 disabled:bg-slate-300 disabled:cursor-not-allowed transition-colors cursor-pointer"
            >
              <i class="fa-solid fa-check-circle"></i>
              <span>Reserva ahora</span>
            </button>

            <router-link
              :to="{ name: 'rooms' }"
              class="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 hover:text-sky-600 transition-colors"
            >
              <i class="fa-solid fa-bed text-xs"></i>
              <span>Explorar más habitaciones</span>
            </router-link>
          </div>

          <!-- Contacto adicional -->
          <div
            v-if="site.email || site.address"
            class="pt-4 border-t border-slate-100 space-y-2 text-sm text-slate-500"
          >
            <p v-if="site.address" class="flex items-start gap-2">
              <i class="fa-solid fa-location-dot text-sky-500 mt-0.5"></i>
              <span>{{ site.address }}</span>
            </p>
            <p v-if="site.email" class="flex items-center gap-2">
              <i class="fa-solid fa-envelope text-sky-500"></i>
              <span class="break-all">{{ site.email }}</span>
            </p>
          </div>
        </div>
      </aside>
    </div>
  </div>
</template>
