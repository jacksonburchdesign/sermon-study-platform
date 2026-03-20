<script setup>
const { token, user, fetchUser } = useAuth()

// This runs once when the application boots up.
// If a token exists in the cookies but the user state is empty, fetch their profile!
await useAsyncData('init-auth', async () => {
  if (token.value && !user.value) {
    await fetchUser()
  }
  return true
})
</script>

<template>
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
</template>