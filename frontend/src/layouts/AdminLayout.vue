<script setup>
    import { ref, onMounted } from 'vue';
    import { useRouter } from 'vue-router';
    import { getUserProfile, logout } from '../services/authService';

    const router = useRouter();

    const user = ref(null);
    const errorMessage = ref("");
    const isLoading = ref(false);
    const sidebarCollapsed = ref(false);
    const userMenuOpen = ref(false);
</script>
<template>
    <!--Contenedor-->
    <div>
        <!--sidebar-->
        <aside>
            <!--Header del sidebar-->
            <div>

            </div>
            <!--Navegacion-->
            <nav>

            </nav>
            <!--ir al sitio publico-->
            <div></div>
        </aside>
        <!--area principal-->
        <div>
            <!--Navegacion superior-->
            <header>

            </header>
            <!--Contenido-->
            <main>
                <RouterView />
            </main>
        </div>
    </div>
</template>