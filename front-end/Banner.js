 document.addEventListener('DOMContentLoaded', function() {
    // 1. SELEÇÃO DE ELEMENTOS ESSENCIAIS
    const sliderContainer = document.querySelector('.slider-container');
    const slides = document.querySelectorAll('.slide');
    const btnAnterior = document.getElementById('anterior');
    const btnProximo = document.getElementById('proximo');

    // Verifica se todos os elementos foram encontrados. Se não, para aqui.
    if (!sliderContainer || slides.length === 0 || !btnAnterior || !btnProximo) {
        console.error("Erro: Elementos do carrossel não foram encontrados. Verifique classes e IDs.");
        return; 
    }

    let slideAtual = 0; 
    const totalSlides = slides.length; 

    function moverSlide() {
        const deslocamento = slideAtual * (-50); 
        sliderContainer.style.transform = `translateX(${deslocamento}%)`;
    }

    // 2. LISTENERS DE EVENTO (CLICKS)
    btnProximo.addEventListener('click', () => {
        if (slideAtual < totalSlides - 1) {
            slideAtual++;
        } else {
            slideAtual = 0; // Loop
        }
        moverSlide();
    });

    btnAnterior.addEventListener('click', () => {
        if (slideAtual > 0) {
            slideAtual--;
        } else {
            slideAtual = totalSlides - 1; // Loop
        }
        moverSlide();
    });
    
    // 3. Inicia o carrossel no primeiro slide
    moverSlide();
});

