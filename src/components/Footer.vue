<script setup>
    // The end of a page: Algo Particular's truth in navy, then its logo (its signature) and the copyright (the ways
    // round the app are in the header's menu, its language too; Sid's world is in the landing's dawn)
</script>

<template>
    <footer>
        <figure class="truth">
            <blockquote>
                <span class="line" v-for="(line, i) in $t('landing.uno').split('\n')" :key="i">{{ line.trim() }}</span>
            </blockquote>
        </figure>
        <img src="../assets/Logo_blue.svg" alt="Algo Particular" loading="lazy">
        <span class="copyright">© Algo Particular</span>
    </footer>
</template>

<style>
    footer {
        background: #F7F8F1;
        width: 100vw;
        padding: 72px 0 40px;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 24px;
    }

    footer .truth {
        margin: 0 0 24px;
        padding: 0 24px;
        display: flex;
        flex-direction: column;
        align-items: center;
    }

    footer blockquote {
        margin: 0;
        font-family: 'Caveat', 'Nunito', helvetica, sans-serif;
        font-weight: 600;
        font-size: 32px;
        line-height: 1.25;
        letter-spacing: 0.01em;
        text-align: center;
        color: #143246;
    }

    footer blockquote .line {
        display: block;
        /* The global span rule paints spans grey */
        color: inherit;
    }

    footer img {
        height: 42px;
    }

    span.copyright {
        color: rgba(20, 50, 70, 0.5);
        font-size: 13px;
        width: 85%;
        text-align: center;
    }

    @media screen and (min-width: 769px) {
        footer blockquote {
            font-size: 40px;
        }
    }
</style>
