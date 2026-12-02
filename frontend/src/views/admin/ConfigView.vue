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
</script>
<template>
    Hola Config
</template>