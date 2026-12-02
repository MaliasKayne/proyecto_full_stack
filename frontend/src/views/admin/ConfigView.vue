<script setup>
import { ref, computed, onMounted } from 'vue';
import Swal from 'sweetalert2';
import { fetchConfig, saveConfig, uploadLogo } from '../../services/configService';
import defaultLogo from "../../assets/img/logo.png";

const backendUrl = import.meta.env.VITE_BACKEND_URL || "http://127.0.0.1:8000";

const isLoading = ref(false);
const isSaving = ref(false);
const isUploadLogo = ref(false);
const fileInput = ref(null);

const form = ref({
    hotel_name: "ADSO Hotel",
    nit: "",
    address: "",
    phone: "",
    email: "",
    logo_url: "/static/images/logo.png",
    google_maps_embed: "",
    facebook_url: "",
    instagram_url: "",
    check_in_time: "15:00",
    check_out_time: "11:00",
    social_networks: [],
    menu: []
});

const logoPreviewUrl = computed(()=> {
    if (!form.value.logo_url) return defaultLogo;
    if (form.value.logo_url.startsWith("http")) return form.value.logo_url;
    return `${backendUrl}${form.value.logo_url}`; 
});

const handleImageError = (e) => {
    e.target.src = defaultLogo;
};

const loadingConfig = async () => {
    isLoading.value = true;
    try {
        const data = await fetchConfig();
        form.value = {
            hotel_name: data.hotel_name || "ADSO Hotel",
            nit: data.nit || "",
            address: data.address || "",
            phone: data.phone || "",
            email: data.email || "",
            logo_url: data.logo_url || "/static/images/logo.png",
            google_maps_embed: data.google_maps_embed || "",
            facebook_url: data.facebook_url || "",
            instagram_url: data.instagram_url || "",
            check_in_time: data.check_in_time || "15:00",
            check_out_time: data.check_out_time || "11:00",
            social_networks: Array.isArray(data.social_networks) ? data.social_networks : [],
            menu: Array.isArray(data.menu) ? data.menu :  []
        }
    } catch (error) {
        Swal.fire({
            icon: "error",
            title: "Error al cargar",
            text: error.response?.data?.detail || "No se pudo obtener la configuracion del sitio.",
            confirmButtonColor: "#0284c7"
        });
    } finally {
        isLoading.value = false;
    }
};

const triggerFileSelect = () => {
    fileInput.value?.click();
};

const handleLogoChange = async (event)=> {
    const file = event.target.files?.[0];
    if (!file) return;
    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];
    if (!allowedTypes.includes(file.type)){
        Swal.fire({
            icon: "warning",
            title: "Formato no valido",
            text: "Selecciona una imagen con un formato valido (JPG, PNG, WEBP)",
            confirmButtonColor: "#0284c7"
        });
        event.target.value = "";
        return;
    }

    isUploadLogo.value = true;
    try {
        const formData = new FormData();
        formData.append("file", file);

        const updated = await uploadLogo(formData);
        form.value.logo_url = updated.logo_url;

        Swal.fire({
            icon:"success",
            title:"Logo Actualizado",
            text: "La imagen del logo se subio y guardo correctamente",
            timer: 1800,
            showConfirmButton: false
        })
    } catch (error) {
        Swal.fire({
            icon: "error",
            title: "Error al subir el logo",
            text: error.response?.data?.detail || "No se pudo subir la imagen.",
            confirmButtonColor: "#0284c7"
        });
    } finally{
        isUploadLogo.value = false;
        event.target.value = "";
    }
};

const handleSubmit = async () => {

};

onMounted(()=>{
    loadingConfig();
});
</script>
<template>
    <div class="p-4 sm:p-6">
        <!--Encabezado-->
        <div class="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
             <div>
                <h2 class="text-2xl font-bold text-slate-800">Configuración del Sitio</h2>
                <p class="text-sm text-slate-500 mt-1">
                    Administra la identidad visual, datos de contacto, horarios y navegación pública del hotel.
                </p>
            </div>
        </div>
        <!--Loader-->
        <div v-if="isLoading" class="flex flex-col items-center justify-center py-20 text-slate-500">
            <i class="fa-solid fa-circle-notch fa-spin text-3xl text-sky-600 mb-3"></i>
            <p class="text-sm font-medium">Cargando configuración...</p>
        </div>
        <!--form-->
        <form v-else @submit.prevent="handleSubmit" class="space-y-6">
            <!--Fila Superior: logo + info de config-->
            <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <!--Logo-->
                <div class="rounded-2xl bg-white border-slate-100 p-6 shadow-sm flex flex-col items-center justify-between text-center">
                    <div class="w-full">
                        <h3 class="text-base font-bold text-slate-800 mb-1">Logo del Hotel</h3>
                        <p class="text-xs text-slate-500 mb-4">JPG, PNG o WEBP (Máx. 5 MB)</p>
                        <div class="relative mx-auto flex h-40 w-40 items-center justify-center rounded-2xl border-2 border-slate-200 border-dashed bg-slate-50 p-3 overflow-hidden">
                            <img 
                                :src="logoPreviewUrl" 
                                @error="handleImageError"
                                alt="Logo del hotel"
                                class="max-h-full max-w-full object-contain"
                            />
                            <div
                                v-if="isUploadLogo"
                                class="absolute inset-0 bg-white/80 flex flex-col items-center justify-center text-sky-600"
                            >
                                <i class="fa-solid fa-circle-notch fa-spin text-2xl mb-1"></i>
                                <span class="text-xs font-semibold">Subiendo...</span>
                            </div>
                        </div>
                        <p class="mt-3 text-[11px] text-slate-400 break-all">
                            {{ form.logo_url }}
                        </p>
                    </div>
                    <div class="w-full mt-5">
                        <input 
                            type="file"
                            ref="fileInput"
                            accept="image/jpeg, image/png, image/webp"
                            class="hidden"
                            @change="handleLogoChange"
                        />
                        <button 
                            type="button"
                            @click="triggerFileSelect"
                            :disabled="isUploadLogo"
                            class="w-full inline-flex items-center justify-center gap-2 rounded-lg border border-sky-200 bg-sky-50 px-4 py-2.5 text-sm font-semibold text-sky-700 hover:bg-sky-600 hover:text-white disabled:opacity-60 transition-colors"
                        >
                            <i class="fa-solid fa-camera"></i>
                            <span>{{ isUploadLogo ? "Subiendo imagen..." : "Cambiar Logo" }}</span>
                        </button>
                    </div>
                </div>
                <!--Info config-->
                <div class="lg:col-span-2 rounded-2xl bg-white border-slate-100 p-6 shadow-sm space-y-4">

                </div>
            </div>
            <!--Redes Sociales + Google Maps-->
            <div class="rounded-b-2xl bg-white border border-slate-100 p-6 shadow-sm space-y-4">
            
            </div>
            <!--Menu del Home + Redes Sociales adicionales-->
            <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">

            </div>
            <!--Boton de guardar-->
            <div class="flex justify-end">
                <button
                    type="submit"
                    :disabled="isSaving"
                    class="inline-flex items-center gap-2 rounded-xl bg-sky-600 px-6 py-3 text-sm font-semibold text-white shadow-md hover:bg-sky-700 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:ring-offset-2 disabled:opacity-60 transition-colors"
                >
                    <i v-if="isSaving" class="fa-solid fa-circle-notch fa-spin"></i>
                    <i v-else class="fa-solid fa-floppy-disk"></i>
                    <span>{{ isSaving ? "Guardando cambios..." : "Guardar Configuración" }}</span>
                </button>
            </div>
        </form>
    </div>
</template>