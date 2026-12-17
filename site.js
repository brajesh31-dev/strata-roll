for(const button of document.querySelectorAll('[data-install]'))button.addEventListener('click',async()=>{
 const output=button.parentElement.querySelector('output');
 try{await navigator.clipboard.writeText(button.dataset.install);output.textContent='Install command copied.'}
 catch{output.textContent=button.dataset.install}
});
