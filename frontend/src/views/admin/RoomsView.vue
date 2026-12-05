<script setup>
import { ref, computed, onMounted } from 'vue';
import Swal from 'sweetalert2';
import {fetchRooms, createRoom, updateRoom, deleteRoom, uploadRoomsImages} from "../../services/roomService";

const backendUrl = import.meta.env.VITE_BACKEND_URL || "http://127.0.0.1:8000";
const rooms = ref([]);
const isLoading = ref(false);
const isSaving = ref(false);
const isUploading = ref(false);

//filtros
const searchQuery = ref("");
const statusFilter = ref("");

//Modal y formulario
const isModalOpen = ref(false);
const isEditing = ref(false);
const currentRoomId = ref(null);
const newAmenity = ref("");
const fileInput = ref(null);

const defaultForm = ()=> ({
    room_number:"",
    type: "Estandar",
    description: "",
    price_per_night: "",
    capacity: 2,
    amenities: [],
    status: "disponible",
    images: []
});

const form = ref(defaultForm());

const roomTypes = ["Estandar","Doble","Suite","Suite Presidencial","Familiar","Cabaña"];
const roomStatuses = [
    {value: "disponible", label: "Disponible", badge: "bg-emerald-100 text-emerald-700 border-emerald-200"},
    {value: "ocupada", label: "Ocupada", badge: "bg-amber-100 text-amber-700 border-amber-200"},
    {value: "mantenimiento", label: "Mantenimiento", badge: "bg-rose-100 text-rose-700 border-rose-200"},
];

const filteredRooms = computed(()=>{
    return rooms.value.filter((room)=>{
        const matchesStatus = !statusFilter.value || room.status === statusFilter.value;
        const query = searchQuery.value.toLowerCase().trim();
        const matchesQuery = 
            !query ||
            room.room_number.toLowerCase().includes(query) ||
            room.type.toLowerCase().includes(query) ||
            (room.description && room.description.toLowerCase.includes(query));
        return matchesStatus && matchesQuery;
    });
});

const openCreateModal = ()=>{
    isEditing.value = false;
    currentRoomId.value = null;
    form.value = defaultForm;
    newAmenity.value = "";
    isModalOpen.value = true;
};
</script>
<template>
    <div class="p-4 sm:p-6">
        <!--Encabezado y boton de crear-->
        <div class="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
                <h2 class="text-2xl font-bold text-slate-800">
                    Gestion de habitaciones
                </h2>
                <p class="text-sm text-slate-500 mt-1">
                    Administra el inventario de habitaciones, tarifas por noche, amenidades y fotografias de las habitaciones
                </p>
            </div>
            <button
                type="button"
                @click="openCreateModal"
                class="inline-flex items-center justify-center gap-2 rounded-xl bg-sky-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-sky-700 transition-colors"
            >
                <i class="fa-solid fa-plus"></i>
                <span>Nueva Habitacion</span>
            </button>
        </div>
        <!--Barra de filtros-->
        <div class="mb-6 rounded-2xl bg-white border border-slate-100 p-4 shadow-sm flex flex-col sm:flex-row gap-3">
            <div class="relative flex-1">
                <i class="fa-solid fa-magnifying-glass absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-sm"></i>
                <input 
                    v-model="searchQuery"
                    placeholder="Buscar por numero, tipo o descripcion"
                    class="w-full rounded-lg border border-slate-300 pl-10 pr-5 py-2 text-sm text-slate-800 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-200"
                />
            </div>
            <select
                v-model="statusFilter"
                class="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-700 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-200 sm:w-52"
            >
                <option value="">
                    Todos los estados
                </option>
                <option v-for="st in roomStatuses" :key="st.value" :value="st.value">
                    {{ st.label }}
                </option>
            </select>
        </div>
        <!--Loader-->
        <div v-if="isLoading" class="flex flex-col items-center justify-center py-20 text-slate-500">
            <i class="fa-solid fa-circle-notch fa-spin text-3xl text-sky-600 mb-3"></i>
            <p class="text-sm font-medium">Cargando habitaciones...</p>
        </div>
        <!--Estado Vacio-->
        <div
            v-else-if="filteredRooms.length === 0"
            class="rounded-2xl bg-white border border-slate-100 p-12 text-center shadow-sm "
        >
            <div>
                <i class="fa-solid fa-door-closed"></i>
            </div>
            <h3>No hay habitaciones para mostrar</h3>
            <p>Crea una nueva habitacion o ajusta los filtros de busqueda</p>
        </div>
        <!--Tabla de habitaciones-->
        <div>

        </div>
        <!--modal crear habitaciones-->
        <div>

        </div>
    </div>
</template>