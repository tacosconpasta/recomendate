# UI Component Library

Librería de componentes base de Recomendate. Todos los componentes consumen las variables de [../styles/](../styles/) y ninguno depende de assets externos (los íconos se dibujan con Views/bordes).

## Color Scheme

Esquema neutro de alto contraste (estilo shadcn): superficies blancas, acciones en casi-negro (`PRIMARY`), grises neutros para apoyo y rojo/verde solo para estados. La paleta vive en `styles/variables/colors.ts` (constante `COLORS`) y se reemplazará manualmente cuando exista una identidad visual; ningún componente debe hardcodear colores.

Los tamaños de fuente y espaciados son estáticos (`styles/variables/fontSize.ts`, `spacing.ts`); no se replica el escalado proporcional por pantalla de LikidationOutlet.

## Packages

- [buttons/](buttons/) — `Button`: variantes `primary | secondary | outline | ghost | destructive`, tamaños `small | medium | large`, soporta `icon`, `disabled` y `loading`.
- [input/](input/) — Controles de formulario:
  - `TextField`: entrada con `label`, `error` (borde y texto destructivo), `helperText`, estado `disabled` y focus ring.
  - `SearchBar`: entrada tipo píldora con lupa y botón de limpiar.
  - `Select`: trigger tipo input que abre un Modal con la lista de opciones (`SelectOption[]`).
  - `Switch`: toggle animado; track `PRIMARY` en ON, `INPUT` en OFF.
  - `Checkbox`: caja con check dibujado, `label` opcional.
  - `RadioButton` / `RadioGroup`: radio individual y grupo controlado por `value`/`onChange`, dirección vertical u horizontal.
- [menu/](menu/) — `Collapsible`: sección plegable con chevron animado, para menús colapsables y acordeones.
- [feedback/](feedback/) — Comunicación con el usuario:
  - `Popup`: aviso flotante con variantes `info | success | error`, cierre manual y `autoHideMs` opcional. Se renderiza posicionado de forma absoluta: debe montarse a nivel de pantalla.
  - `Modal`: diálogo centrado con backdrop; con `onConfirm` renderiza par Cancelar/Confirmar (`destructive` para confirmaciones de borrado), sin `onConfirm` solo muestra Cerrar.
- [media/](media/) — `ProfilePicture`: avatar circular con imagen remota y fallback a iniciales del nombre.

## Import

```ts
import { Button, TextField, Modal } from "../components";
```

## Rules

- Todo componente nuevo debe tomar colores de `COLORS`, tamaños de `fontSizes`, espaciado de `spacingVariables` y radios de `radiusVariables`.
- Los componentes controlados reciben su estado por props (`value`/`onChange`); no guardan estado propio del dato.
- Toda acción destructiva debe confirmarse con `Modal` y `destructive`.
- Incluir `accessibilityRole`/`accessibilityState` en cualquier control interactivo nuevo.
