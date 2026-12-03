<script setup>
    // The end of a page: only Algo Particular's logo and the copyright (the ways round the app are in the header's
    // menu, its language too; Sid's world is under the landing's quote)
</script>

<template>
    <footer>
        <img src="../assets/Logo_blue.svg" alt="Algo Particular" loading="lazy">
        <span class="copyright">© Algo Particular</span>
    </footer>
</template>

<style>
    footer {
        background: #F7F8F1;
        width: 100vw;
        padding: 64px 0 40px;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 24px;
    }

    footer img {
        height: 58px;
    }

    span.copyright {
        color: rgba(20, 50, 70, 0.5);
        font-size: 13px;
        width: 85%;
        text-align: center;
    }
</style>
