import type { ComponentType } from 'react';
import { TextInputC } from './components/TextInput.js';
import { NumberInputC } from './components/NumberInput.js';
import { DateInputC } from './components/DateInput.js';
import { DropdownC } from './components/Dropdown.js';
import { CheckboxC } from './components/Checkbox.js';
import { FileUploadC } from './components/FileUpload.js';
import { CameraCaptureC } from './components/CameraCapture.js';
import { AddressC } from './components/Address.js';
import { RepeatableGroupC } from './components/RepeatableGroup.js';
import { SectionHeaderC, TextBlockC, DividerC, SpacerC, ImageC } from './components/Layout.js';

export interface RendererProps {
  name: string;
  label: string;
  placeholder?: string;
  validation?: Record<string, unknown>;
  helperText?: string;
  ariaLabel?: string;
  // Currency / unit symbol displayed as a prefix or suffix inside the input.
  // Numeric inputs treat it as a prefix; text inputs treat it as a suffix.
  symbol?: string;
  // Extra CSS class merged onto the underlying input element. Lets a form
  // author tag a specific instance for downstream styling without editing
  // the renderer itself.
  validatorClassName?: string;
  value: unknown;
  onChange: (v: unknown) => void;
  error?: string;
}

// Keep this mapping in lock-step with the form-component library on the
// engine. When the API surfaces a componentType the renderer doesn't know
// about, the live preview falls back to the red "No renderer for component
// type: X" error — fix it here, not in the preview path.
export const registry: Record<string, ComponentType<RendererProps>> = {
  // Text-like inputs (single-line / multi-line / domain-validated)
  text:            TextInputC,
  textarea:        TextInputC,
  email:           TextInputC,
  phone:           TextInputC,
  url:             TextInputC,
  validatedText:   TextInputC,
  name:            TextInputC,
  bankAccount:     TextInputC,
  time:            TextInputC,

  // Numerics
  integer:         NumberInputC,
  decimal:         NumberInputC,
  currency:        NumberInputC,
  percentage:      NumberInputC,

  // Dates
  date:            DateInputC,
  dateTime:        DateInputC,
  dateRange:       DateInputC,

  // Choice
  dropdown:        DropdownC,
  radio:           DropdownC,
  multiSelectDropdown: DropdownC,
  checkbox:        CheckboxC,
  toggle:          CheckboxC,
  checkboxGroup:   CheckboxC,

  // File / capture
  fileUpload:      FileUploadC,
  imageUpload:     FileUploadC,
  documentUpload:  FileUploadC,
  cameraCapture:   CameraCaptureC,
  image:           ImageC,

  // Composite
  address:         AddressC,
  repeatableGroup: RepeatableGroupC,

  // Layout-only (no value collected)
  sectionHeader:   SectionHeaderC,
  textBlock:       TextBlockC,
  divider:         DividerC,
  spacer:          SpacerC,
};
