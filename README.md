# EducApp

**EducApp** es una aplicación educativa móvil desarrollada con **Ionic 8, Angular 20 y TypeScript**. Su propósito es ofrecer un espacio de aprendizaje organizado por cursos, con lecciones breves, evaluaciones, tarjetas de estudio y seguimiento del avance del estudiante.

Este repositorio contiene el código fuente del proyecto. La aplicación utiliza componentes de Ionic para la interfaz y Angular para organizar las pantallas, los datos y la lógica.

## 1. ¿Qué contiene la aplicación?

La información educativa está organizada en nueve cursos:

1. **Fundamentos de programación**
2. **Redes de computadoras**
3. **Matemática básica**
4. **Ciencias naturales**
5. **Inglés básico**
6. **Ecuador: país y cultura**
7. **Ofimática esencial**
8. **Pedagogía y tecnología**
9. **Pensamiento crítico e IA**

Cada curso contiene contenido de aprendizaje, preguntas de evaluación y términos de glosario. Las lecciones presentan explicaciones y, cuando corresponde, una idea clave o un dato complementario.

### Funcionalidades principales

- **Bienvenida y navegación:** pantalla inicial y navegación entre las secciones de la aplicación.
- **Cursos:** consulta de los cursos disponibles, su descripción, categoría y nivel.
- **Lecciones:** lectura del contenido de cada tema y registro de las lecciones completadas.
- **Evaluaciones (quiz):** preguntas de opción múltiple, corrección de respuestas y explicación de la respuesta correcta.
- **Tarjetas de estudio:** tarjetas que se pueden girar para repasar preguntas y conceptos del glosario; el estudiante puede marcar cuáles conoce.
- **Explorar:** consulta de términos y definiciones del glosario.
- **Progreso:** visualización del avance, puntos de experiencia (XP), nivel, racha de actividad, evaluaciones y actividad semanal.
- **Reto del día:** selección diaria de cinco preguntas mezcladas de los cursos. Las preguntas del reto se mantienen durante ese día.
- **Favoritos:** posibilidad de marcar cursos para encontrarlos con facilidad.
- **Perfil y ajustes:** personalización del nombre, avatar, meta diaria, animaciones y tema claro/oscuro.

## 2. Tecnologías utilizadas

| Tecnología | Uso dentro del proyecto |
|---|---|
| **Ionic 8** | Componentes y experiencia de interfaz orientada a dispositivos móviles. |
| **Angular 20** | Estructura de la aplicación, componentes, navegación y servicios. |
| **TypeScript** | Lenguaje utilizado para implementar la lógica y definir los tipos de datos. |
| **Angular Signals** | Gestión reactiva de estados como progreso, perfil y tema. |
| **HTML** | Estructura de las vistas de cada pantalla. |
| **SCSS** | Estilos, colores, distribución y adaptación visual. |
| **Ionicons** | Iconografía de la interfaz. |
| **localStorage** | Persistencia local de preferencias y progreso en el navegador del dispositivo. |
| **RxJS** | Biblioteca incluida entre las dependencias de Angular para programación reactiva. |

## 3. Organización del código

La estructura principal del proyecto es:

```text
educapp/
├── src/
│   ├── app/
│   │   ├── data/
│   │   │   └── cursos.data.ts
│   │   ├── models/
│   │   │   └── curso.model.ts
│   │   ├── pages/
│   │   │   ├── bienvenida/
│   │   │   ├── tabs/
│   │   │   ├── cursos/
│   │   │   ├── curso/
│   │   │   ├── leccion/
│   │   │   ├── quiz/
│   │   │   ├── tarjetas/
│   │   │   ├── explorar/
│   │   │   ├── progreso/
│   │   │   └── ajustes/
│   │   ├── services/
│   │   │   ├── cursos.service.ts
│   │   │   ├── progreso.service.ts
│   │   │   ├── perfil.service.ts
│   │   │   └── tema.service.ts
│   │   ├── shared/
│   │   │   └── anillo.component.*
│   │   ├── app.component.ts
│   │   └── app.routes.ts
│   ├── theme/
│   │   └── variables.scss
│   ├── global.scss
│   └── main.ts
├── angular.json
├── ionic.config.json
├── package.json
├── tsconfig.json
└── README.md
```

### ¿Por qué está dividido de esta manera?

La separación por carpetas permite mantener el código ordenado y facilita su mantenimiento:

- **`pages/`:** cada carpeta representa una pantalla o sección. Sus archivos TypeScript contienen la lógica; HTML define lo que se muestra y SCSS controla su apariencia.
- **`components/shared/`:** contiene elementos reutilizables. Por ejemplo, el componente del anillo de progreso evita repetir la misma implementación visual en varias pantallas.
- **`services/`:** concentra operaciones y reglas que pueden utilizar distintas pantallas. Así se evita duplicar lógica.
- **`models/`:** define la forma de los datos mediante interfaces y tipos. Por ejemplo, `Curso`, `Leccion`, `Pregunta` y `Termino`.
- **`data/`:** contiene los datos educativos que utiliza la aplicación. `cursos.data.ts` reúne cursos, lecciones, preguntas y glosarios.
- **`theme/` y archivos SCSS:** centralizan los estilos y variables visuales.

## 4. ¿Cómo funciona internamente?

### Datos de los cursos

`cursos.data.ts` contiene la información educativa. `curso.model.ts` define los tipos que describen esa información. Esto permite que los servicios y las pantallas trabajen con una estructura consistente.

### Servicios

- **`CursosService`:** entrega la lista de cursos, busca un curso por su identificador, calcula minutos y lecciones, y prepara el reto diario con preguntas mezcladas.
- **`ProgresoService`:** registra lecciones completadas, puntajes, XP, niveles, rachas, favoritos, tarjetas conocidas y actividad. Utiliza Signals para actualizar el estado y `localStorage` para conservarlo.
- **`PerfilService`:** administra el nombre, avatar, meta diaria, preferencia de animaciones y estado de la bienvenida. Guarda estos datos localmente.
- **`TemaService`:** controla el modo claro u oscuro y conserva la preferencia del usuario.

### Puntos de experiencia y niveles

El servicio de progreso asigna experiencia por actividades. En la implementación actual, completar una lección nueva suma 10 XP; cada acierto en una evaluación o reto suma 5 XP. Completar todas las preguntas del reto diario concede un bono adicional de 10 XP. Cada 50 XP se avanza un nivel.

### Almacenamiento

La aplicación utiliza `localStorage` del navegador para guardar el progreso, el perfil y el tema. Esto significa que los datos se conservan en el mismo navegador y dispositivo mientras no se borren sus datos. **El proyecto no implementa una base de datos remota ni sincronización entre dispositivos**, por lo que el progreso local no se comparte automáticamente con otros equipos.

## 5. Requisitos para instalar y ejecutar

Para ejecutar el proyecto en un entorno de desarrollo se necesita:

- **Node.js 24 o superior**, según la configuración indicada en `package.json`.
- **npm**, que se instala junto con Node.js.
- Un navegador moderno.
- Git es necesario únicamente si se desea clonar el repositorio desde la terminal.

Comprueba las versiones:

```bash
node -v
npm -v
```

## 6. Instalación

### Opción A: clonar desde GitHub

Una vez publicado el repositorio, ejecuta:

```bash
git clone https://github.com/SETT426/educapp.git
cd educapp
npm install
```

### Opción B: descargar el código ZIP

1. En GitHub, abre el repositorio.
2. Pulsa **Code** y selecciona **Download ZIP**.
3. Descomprime el archivo.
4. Abre una terminal dentro de la carpeta del proyecto.
5. Ejecuta:

```bash
npm install
```

## 7. Ejecutar la aplicación

Para iniciar el servidor de desarrollo:

```bash
npm start
```

La configuración ejecuta Angular y normalmente permite acceder desde:

```text
http://localhost:4200
```

Para detener el servidor, utiliza `Ctrl + C` en la terminal.

## 8. Compilar el proyecto

Para generar una compilación de producción:

```bash
npm run build
```

Angular genera los archivos compilados en la carpeta de salida configurada por el proyecto. La carpeta de compilación no se incluye en Git porque se puede volver a generar a partir del código fuente.

## 9. ¿Por qué se utilizan estas tecnologías y estructuras?

- **Ionic** permite construir una interfaz con componentes pensados para una experiencia móvil y una presentación consistente.
- **Angular** facilita dividir la aplicación en componentes, organizar rutas y reutilizar servicios.
- **TypeScript** permite declarar tipos e interfaces, lo que ayuda a detectar errores y comprender qué información espera cada parte del programa.
- **Los servicios** separan la lógica de negocio de la presentación. Por ejemplo, las reglas para sumar XP no necesitan estar repetidas en cada pantalla.
- **Signals** permiten que la interfaz reaccione a cambios de estado, como completar una lección o cambiar el tema.
- **`localStorage`** permite conservar preferencias y progreso sin requerir una cuenta o servidor externo.

## 10. Alcance y consideraciones

EducApp es un proyecto de aprendizaje con contenido y lógica gestionados localmente. No requiere iniciar sesión ni conectarse a un servidor para utilizar las funciones implementadas. El progreso pertenece al navegador/dispositivo donde se utiliza la aplicación. Si se borran los datos del navegador, puede perderse esa información.

El repositorio contiene el código fuente y los archivos de configuración necesarios para instalar dependencias, ejecutar y compilar el proyecto. La carpeta `node_modules` no se incluye: se genera mediante `npm install`.

## 11. Autoría y propósito académico

Proyecto **EducApp**, desarrollado como aplicación educativa para organizar contenidos de distintas áreas y apoyar el aprendizaje mediante lecciones, práctica, evaluaciones y seguimiento del progreso.

El código se encuentra disponible públicamente para revisión académica y consulta del funcionamiento interno.

---

**Repositorio:** https://github.com/SETT426/educapp


## Mejoras de aprendizaje

- **Buscador de cursos y lecciones:** encuentra cursos y lecciones por texto, sin distinguir mayúsculas ni tildes, y abre directamente la lección elegida.
- **Continuar donde me quedé:** se conserva la última lección abierta dentro de la clave de progreso existente.
- **Simulacro cronometrado:** utiliza las preguntas del curso, asigna un minuto a cada pregunta, presenta la calificación sobre 10 y explica los errores al finalizar. No modifica los XP.
- **Notas por lección:** los apuntes se guardan automáticamente en el almacenamiento local del dispositivo, separados por curso y lección.
- **Interfaz adaptable:** tarjetas y controles coherentes, estilos compatibles con los colores de Ionic y ajustes para pantallas estrechas. La opción de desactivar animaciones se respeta globalmente.

Las nuevas notas utilizan la clave local `educapp-notas-v1`. Se mantienen las claves existentes `educapp-progreso`, `educapp-perfil` y `educapp-tema-v2`.


## Personalización visual

En **Ajustes** se puede cambiar la apariencia global de EducApp. El usuario puede alternar entre modo claro y oscuro, elegir paletas (Azul noche, Verde bosque, Violeta, Grafito, Rosa y Océano) o definir colores principales y secundarios con selectores personalizados. Los cambios se reflejan en los fondos, superficies, tarjetas, barras, botones, iconos y navegación, con una vista previa en vivo. Las preferencias se guardan localmente en `educapp-tema-v2` y se conservan al volver a abrir la aplicación.
