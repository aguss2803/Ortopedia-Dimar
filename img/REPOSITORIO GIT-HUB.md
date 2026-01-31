REPOSITORIO GIT-HUB



* FLUJO DE TRABAJO



Usaremos los siguientes comandos dentro de la terminal:

Para:

1. Realizar cambios --> **(GIT .ADD)**
2. Guardar cambios --> **(GIT COMMIT -M "Mensaje en cuestión")**
3. Subir cambios a GitHub --> **(GIT PUSH)**
4. Clonar un repositorio desde GitHub --> **(GIT CLONE URL)**
5. Ver el estado de los archivos --> **(GIT STATUS)**
6. Bajar cambios del repositorio remoto --> **(GIT PULL)**



* CREAR UN REPOSITORIO NUEVO DESDE CERO



OPCION 1 - DESDE GITHUB:



1. Entrar a GitHub Internet
2. Clic en **New Repository**
3. Elegir nombre y -> **Create Repository**
4. Luego en la terminal de GitHub colocar los siguiente comandos:

 	- **git remote add origin +(enelace del repositorio)**

\*\*- git Branch -M main\*\*

	\*\*- git push -u origin main\*\*






OPCION 2 - DESDE LA COMPUTADORA:



1. Si ya hay una carpeta armada, colocar en la terminal:

 	**- cd (nombre del proyecto)**

\*\*- git init\*\*

	\*\*- git add.\*\*

	\*\*- git commit -m "Primer Commit"\*\*

	\*\*- git remote add origin URL\*\*

	\*\*- git push -u origin main\*\*

	\*\*- ``\*\*






* BRANCH (RAMAS)



Una Branch es un "copia" del proyecto donde trabajaras sin romper lo principal

colocaremos en la terminal del proyecto:

Para:

1. Crear una rama --> **git Branch (nombre de la rama)**
2. Moverte a esa rama --> **git checkout (nombre de la rama)**
3. Crear + moverse --> **git checkout -b (nueva-rama)**
4. Unir una rama a otra --> **git merge (nombre-rama)**



* PULL REQUEST



Cuando queres unir tu rama a la main:

1. subis tu rama **(git push)**
2. ir a GitHub
3. Click **Pull Request**
4. poner titulo y descripcion
5. Un compañero revisa y aprueba



* .GITIGNORE !!!!



Evita subri archivos que no deben ir a GitHub



ej:

* **.env**
* **node\_modules/**
* **builds temporales (dist/)**



* HACER UN ROLLBACK(VOLVER ATRAR UNA VERSION)



Segun que quiero hacer:

1. Quiro volver una version sin borrar historial? --> **GIT REVERT**
2. Quiro borrar cambios completamente? --> **RESET--HARD + PUSH--FORCE**
3. Mi sitio en /docs y quiero restaurar solo eso --> **CHECKOUT DE CARPETA**
4. No quiero usar terminal --> **REVERT** (Desde GitHub)



* PARA PUBLICAR PAGINA DESDE GITHUB



1. Subir el proyecto a GitHub
2. Activar GitHub Page

 	Para ello tendemos 3 opciones:

 

 	**OPCION 1:** PUBLICAR DESDE LA RAMA MAIN

 	\* Entrar al respoistorio de GitHub

 	\* Ir a Settings

 	\* En el menui izquierdo buscar Pages

 	\* Donde dice Source, Elegir:

&nbsp;	\*\*+ Branch: main\*\*

		\*\*+ Folder: /root\*\*


 	\* Hacer click en **SAVE**



\*\*OPCION 2:\*\* USAR LA CARPETA DOCS/


 	\* Crear la carpeta /docs

 	\* Colocar ahi tu index.html

 	\* Subir los cambios

 	\* En Settings -> Pages elegi:

 		**+ Branch: Main**

 		**+ Folder: /docs**

 

 	**OPCION 3:** PUBLICAR UN PROYECTO COMPILADO (REACT, VUE, ANGULAR)

 	si usamos frameworks que generan archivos de build:

 	\* Hacer un build --> **npm run build**

 	\* Renombrar la carpeta final a docs

 	\* Subirla a GitHub

 	\* Activa GitHub Page apuntando a /docs

