import {createRouter, createWebHistory} from 'vue-router'
//Layouts
import PublicLayout from '../layouts/PublicLayout.vue'
//Views
import HomeView from '../views/public/HomeView.vue';
import RoomsPublicView from '../views/public/RoomsPublicView.vue';
import RoomDetailView from '../views/public/RoomDetailView.vue';
import GalleryView from '../views/public/GalleryView.vue';


const routes = [
    //PUBLICO
    {
        path: '/',
        component: PublicLayout,
        children: [
            {path: '', name: 'home', component: HomeView},
            {path: 'gallery', name: 'homegallery', component: GalleryView},
            {path: 'rooms', name: 'rooms', component: RoomsPublicView},
            {path: 'rooms/:room_id', name: 'room-detail', component:RoomDetailView },
        ]
    },
    //AUTH
    /*
    {

    },
    //USERS
    {

    },
    //ADMIN
    {

    }
    */
];

const router = createRouter({
    history: createWebHistory(),
    routes
});

export default router;