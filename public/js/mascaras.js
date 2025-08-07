document.addEventListener('DOMContentLoaded', function () {
    const form = document.getElementById('formContato');
  
    form.addEventListener('submit', function (e) {
      const campos = form.querySelectorAll('[required]');
      let valido = true;
  
      campos.forEach(campo => {
        campo.classList.remove('is-invalid');
  
        // Validação específica para o nome
        if (campo.name === 'name') {
          const regexNome = /^[A-Za-zÀ-ÿ\s]{3,}$/;
          if (!regexNome.test(campo.value.trim())) {
            campo.classList.add('is-invalid');
            valido = false;
          }
          return;
        }
  
        if (!campo.checkValidity()) {
          campo.classList.add('is-invalid');
          valido = false;
        }
      });
  
      if (!valido) {
        e.preventDefault();
      }
    });
  });
  