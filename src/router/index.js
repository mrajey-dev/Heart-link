import { createRouter, createWebHistory } from "vue-router";
import Home from "@/views/Home.vue";
import Details from "@/views/Details.vue";
import MyBooking from "@/views/MyBooking.vue";
import Profile from "@/views/Profile.vue";
import Notifications from "@/views/Notifications.vue";
import DatePlanner from '@/views/DatePlanner.vue'
import ChatList from '@/views/ChatList.vue'
import ChatWindow from '@/views/ChatWindow.vue'


const routes = [
  { path: "/", name: "AuthPage", component: () => import('@/views/AuthPage.vue') },
  { path: "/home", name: "Home", component: Home },
  {
    path: "/details/:id",
    name: "Details",
    component: Details
  },
  {
    path: '/chatpopup/:id',
    name: 'ChatPopup',
    component: () => import('@/views/ChatPopupPage.vue') // We'll create this new component
  },
  {
    path: '/otp-login',
    component: () => import('@/views/OtpLogin.vue')
  },
  { path: "/my-bookings", name: "MyBooking", component: MyBooking },
  { path: "/profile", name: "Profile", component: () => import('@/views/Profile.vue') },
  { path: "/notifications", name: "Notifications", component: Notifications },
  {
    path: '/date-planner/:id',
    name: 'DatePlanner',
    component: DatePlanner
  },
  {
    path: '/chats',
    name: 'ChatList',
    component: ChatList
  },
  {
    path: '/chat/:id',
    name: 'ChatWindow',
    component: ChatWindow
  },
  {
    path: "/upgrade",
    name: "Upgrade",
    component: () => import("@/views/Upgrade.vue")
  },
  {
    path: "/myplans",
    name: "MyPlans",
    component: () => import("@/views/MyPlans.vue")
  },
  {
    path: '/mymatches',
    name: 'MyMatches',
    component: () => import('@/pages/MyMatches.vue')
  },
];

export default createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior(to, from, savedPosition) {
    if (savedPosition) return savedPosition;
    return false;
  }
});