import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { InteractionContract } from '@origostudio/core';
import {
  AlertComponent,
  AlertProps,
  AutocompleteComponent,
  AutocompleteProps,
  ButtonComponent,
  ButtonProps,
  CardComponent,
  CardProps,
  CheckboxComponent,
  CheckboxProps,
  ChipComponent,
  ChipProps,
  ComboboxComponent,
  ComboboxProps,
  ContainerComponent,
  ContainerProps,
  DatePickerComponent,
  DatePickerProps,
  DateRangePickerComponent,
  DateRangePickerProps,
  DividerComponent,
  DividerProps,
  DropzoneComponent,
  DropzoneProps,
  FileInputComponent,
  FileInputProps,
  FormFieldComponent,
  FormFieldProps,
  GridComponent,
  GridProps,
  HBoxComponent,
  HBoxProps,
  InputNumberComponent,
  InputNumberProps,
  MultiSelectComponent,
  MultiSelectProps,
  OrigoToastService,
  RadioGroupComponent,
  RadioGroupProps,
  RichTextEditorComponent,
  RichTextEditorProps,
  SelectComponent,
  SelectProps,
  StackComponent,
  StackProps,
  TextareaComponent,
  TextareaProps,
  TextInputComponent,
  TextInputProps,
  TimePickerComponent,
  TimePickerProps,
  VBoxComponent,
  VBoxProps,
} from '@origostudio/angular-renderer';

@Component({
  selector: 'admin-register-page',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ReactiveFormsModule,
    ContainerComponent,
    GridComponent,
    StackComponent,
    VBoxComponent,
    HBoxComponent,
    CardComponent,
    DividerComponent,
    FormFieldComponent,
    TextInputComponent,
    InputNumberComponent,
    TextareaComponent,
    RadioGroupComponent,
    SelectComponent,
    MultiSelectComponent,
    AutocompleteComponent,
    ComboboxComponent,
    DatePickerComponent,
    TimePickerComponent,
    DateRangePickerComponent,
    FileInputComponent,
    DropzoneComponent,
    RichTextEditorComponent,
    ChipComponent,
    CheckboxComponent,
    ButtonComponent,
    AlertComponent,
  ],
  template: `
    <origo-container [contract]="containerContract">
      <div class="register-page" data-testid="register-page">
        <header class="register-page__header">
          <h1 class="register-page__title">Workspace Registration &amp; Onboarding (Epic 1)</h1>
          <p class="register-page__subtitle">
            Covers TextInput, InputNumber, Textarea, RadioGroup, Select, MultiSelect, Autocomplete,
            Combobox, DatePicker, TimePicker, DateRangePicker, FileInput, Dropzone, RichTextEditor,
            Chip, Checkbox, VBox, HBox, Grid, Stack, Card, FormField, and Divider.
          </p>
        </header>

        @if (statusAlert(); as alert) {
          <origo-alert [contract]="alert" (close)="statusAlert.set(null)" />
        }

        <form (submit)="onSubmit($event)" novalidate>
          <origo-stack [contract]="formStackContract">
            <origo-card [contract]="identityCardContract">
              <origo-grid [contract]="twoColGridContract">
                <origo-form-field [contract]="fullNameFieldContract()">
                  <origo-text-input
                    [contract]="fullNameContract()"
                    (valueChange)="fullName.set($event)"
                  />
                </origo-form-field>

                <origo-form-field [contract]="emailFieldContract()">
                  <origo-text-input
                    [contract]="emailContract()"
                    (valueChange)="email.set($event)"
                  />
                </origo-form-field>

                <origo-form-field [contract]="teamSizeFieldContract">
                  <origo-input-number
                    [contract]="teamSizeContract()"
                    (valueChange)="teamSize.set($event ?? 1)"
                  />
                </origo-form-field>

                <origo-form-field [contract]="regionFieldContract">
                  <origo-select
                    [contract]="regionSelectContract()"
                    (valueChange)="region.set($any($event) || 'us-east')"
                  />
                </origo-form-field>
              </origo-grid>
            </origo-card>

            <origo-card [contract]="orgCardContract">
              <origo-vbox [contract]="vboxContract">
                <origo-form-field [contract]="tierFieldContract">
                  <origo-radio-group
                    [contract]="tierRadioContract()"
                    (valueChange)="planTier.set($event)"
                  />
                </origo-form-field>

                <origo-grid [contract]="twoColGridContract">
                  <origo-form-field [contract]="rolesFieldContract">
                    <origo-multi-select
                      [contract]="rolesContract()"
                      (valueChange)="selectedRoles.set($any($event) || [])"
                    />
                  </origo-form-field>

                  <origo-form-field [contract]="countryFieldContract">
                    <origo-autocomplete
                      [contract]="countryContract()"
                      (valueChange)="country.set($any($event) || '')"
                    />
                  </origo-form-field>

                  <origo-form-field [contract]="industryFieldContract">
                    <origo-combobox
                      [contract]="industryContract()"
                      (valueChange)="industry.set($any($event) || '')"
                    />
                  </origo-form-field>
                </origo-grid>

                <div class="chips-section">
                  <span class="chips-section__label">Capability Interests (Chip):</span>
                  <origo-hbox [contract]="hboxContract">
                    @for (topic of availableTopics; track topic) {
                      <origo-chip
                        [contract]="getTopicChipContract(topic)"
                        (selectedChange)="toggleTopic(topic, $event)"
                      />
                    }
                  </origo-hbox>
                </div>
              </origo-vbox>
            </origo-card>

            <origo-card [contract]="scheduleCardContract">
              <origo-grid [contract]="threeColGridContract">
                <origo-form-field [contract]="startDateFieldContract">
                  <origo-date-picker
                    [contract]="startDateContract()"
                    (valueChange)="startDate.set($event ?? '')"
                  />
                </origo-form-field>

                <origo-form-field [contract]="slotTimeFieldContract">
                  <origo-time-picker
                    [contract]="slotTimeContract()"
                    (valueChange)="onboardingTime.set($event ?? '')"
                  />
                </origo-form-field>

                <origo-form-field [contract]="trialWindowFieldContract">
                  <origo-date-range-picker
                    [contract]="trialWindowContract()"
                    (valueChange)="trialWindow.set($event)"
                  />
                </origo-form-field>
              </origo-grid>
            </origo-card>

            <origo-card [contract]="contentCardContract">
              <origo-stack [contract]="innerStackContract">
                <origo-form-field [contract]="notesFieldContract">
                  <origo-textarea
                    [contract]="notesContract()"
                    (valueChange)="orgNotes.set($event)"
                  />
                </origo-form-field>

                <div class="rich-editor-field">
                  <span class="rich-editor-field__label"
                    >Workspace Welcome Bio (RichTextEditor)</span
                  >
                  <origo-rich-text-editor
                    [contract]="richEditorContract"
                    [formControl]="bioControl"
                  />
                </div>

                <origo-grid [contract]="twoColGridContract">
                  <origo-form-field [contract]="avatarFieldContract">
                    <origo-file-input
                      [contract]="fileInputContract"
                      (fileSelect)="onAvatarSelect($event)"
                      (fileRemove)="onAvatarRemove($event)"
                    />
                  </origo-form-field>

                  <origo-form-field [contract]="docsFieldContract">
                    <origo-dropzone
                      [contract]="dropzoneContract"
                      (fileDrop)="onDocsDrop($event)"
                      (fileSelect)="onDocsDrop($event)"
                      (fileRemove)="onDocsRemove($event)"
                    />
                  </origo-form-field>
                </origo-grid>

                <origo-divider [contract]="termsDividerContract" />

                <origo-checkbox
                  [contract]="termsContract()"
                  (checkedChange)="acceptedTerms.set($event)"
                />

                <div class="register-actions">
                  <origo-button [contract]="submitBtnContract" (action)="submitRegistration()" />
                  <origo-button [contract]="resetBtnContract" (action)="resetForm()" />
                </div>
              </origo-stack>
            </origo-card>

            <origo-card [contract]="summaryCardContract">
              <pre class="register-summary" data-testid="register-state-json">{{
                stateSnapshot()
              }}</pre>
            </origo-card>
          </origo-stack>
        </form>
      </div>
    </origo-container>
  `,
  styles: [
    `
      .register-page {
        display: flex;
        flex-direction: column;
        gap: var(--origo-space-lg);
      }

      .register-page__header {
        display: flex;
        flex-direction: column;
        gap: var(--origo-space-xs);
      }

      .register-page__title {
        margin: 0;
        font-size: 1.5rem;
      }

      .register-page__subtitle {
        margin: 0;
        color: var(--origo-color-text-secondary);
        max-inline-size: 72ch;
      }

      .chips-section {
        display: flex;
        flex-direction: column;
        gap: var(--origo-space-xs);
      }

      .chips-section__label,
      .rich-editor-field__label {
        font-size: var(--origo-font-size-sm);
        font-weight: var(--origo-font-weight-medium);
        color: var(--origo-color-text-primary);
      }

      .rich-editor-field {
        display: flex;
        flex-direction: column;
        gap: var(--origo-space-xs);
      }

      .register-actions {
        display: flex;
        flex-wrap: wrap;
        gap: var(--origo-space-sm);
      }

      .register-summary {
        margin: 0;
        padding-inline: var(--origo-space-md);
        padding-block: var(--origo-space-md);
        border-radius: var(--origo-radius-sm);
        background-color: var(--origo-color-surface-secondary);
        color: var(--origo-color-text-primary);
        font-size: var(--origo-font-size-xs);
        overflow-x: auto;
      }
    `,
  ],
})
export class RegistrationPageComponent {
  private readonly toastService = inject(OrigoToastService);

  readonly fullName = signal('Elena Vance');
  readonly email = signal('elena.vance@origo.studio');
  readonly teamSize = signal(18);
  readonly region = signal('us-east');
  readonly planTier = signal('enterprise');
  readonly selectedRoles = signal<unknown[]>(['architect', 'reviewer']);
  readonly country = signal('United States');
  readonly industry = signal('Financial Services');
  readonly selectedTopics = signal<string[]>(['Shadow DOM', 'RTL / i18n']);
  readonly startDate = signal('2026-12-10T00:00:00.000Z');
  readonly onboardingTime = signal('10:30');
  readonly trialWindow = signal<unknown>(null);
  readonly orgNotes = signal('Migrating 12 enterprise portal modules to BADL v1.');
  readonly bioControl = new FormControl('Welcome to our Origo Design enterprise workspace.', {
    nonNullable: true,
  });
  readonly avatarFiles = signal<string[]>([]);
  readonly complianceDocs = signal<string[]>([]);
  readonly acceptedTerms = signal(true);
  readonly submittedAttempt = signal(false);
  readonly statusAlert = signal<InteractionContract<AlertProps> | null>(null);

  readonly availableTopics = ['Shadow DOM', 'RTL / i18n', 'Design Tokens', 'WCAG 2.1 AA'];

  readonly containerContract: InteractionContract<ContainerProps> = {
    id: 'register-container',
    type: 'Container',
    props: { fluid: true, padding: '0' },
  };

  readonly formStackContract: InteractionContract<StackProps> = {
    id: 'register-stack',
    type: 'Stack',
    props: { direction: 'column', gap: 'var(--origo-space-lg)' },
  };

  readonly innerStackContract: InteractionContract<StackProps> = {
    id: 'register-inner-stack',
    type: 'Stack',
    props: { direction: 'column', gap: 'var(--origo-space-md)' },
  };

  readonly vboxContract: InteractionContract<VBoxProps> = {
    id: 'register-vbox',
    type: 'VBox',
    props: { gap: 'var(--origo-space-md)' },
  };

  readonly hboxContract: InteractionContract<HBoxProps> = {
    id: 'register-chips-hbox',
    type: 'HBox',
    props: { gap: 'var(--origo-space-sm)' },
  };

  readonly twoColGridContract: InteractionContract<GridProps> = {
    id: 'register-grid-2col',
    type: 'Grid',
    props: { columns: 2, gap: 'var(--origo-space-md)', responsive: { sm: 1, md: 2 } },
  };

  readonly threeColGridContract: InteractionContract<GridProps> = {
    id: 'register-grid-3col',
    type: 'Grid',
    props: { columns: 3, gap: 'var(--origo-space-md)', responsive: { sm: 1, md: 2, lg: 3 } },
  };

  readonly identityCardContract: InteractionContract<CardProps> = {
    id: 'register-identity-card',
    type: 'Card',
    props: { title: '1. Account Owner & Region', elevation: 'sm' },
  };

  readonly orgCardContract: InteractionContract<CardProps> = {
    id: 'register-org-card',
    type: 'Card',
    props: { title: '2. Organization Profile & Selection Controls', elevation: 'sm' },
  };

  readonly scheduleCardContract: InteractionContract<CardProps> = {
    id: 'register-schedule-card',
    type: 'Card',
    props: { title: '3. Onboarding Schedule (UTC-Normalized Pickers)', elevation: 'sm' },
  };

  readonly contentCardContract: InteractionContract<CardProps> = {
    id: 'register-content-card',
    type: 'Card',
    props: { title: '4. Documentation, Files & Confirmation', elevation: 'sm' },
  };

  readonly summaryCardContract: InteractionContract<CardProps> = {
    id: 'register-summary-card',
    type: 'Card',
    props: { title: 'Captured Registration Payload', variant: 'outline' },
  };

  readonly fullNameInvalid = computed(() => this.submittedAttempt() && !this.fullName().trim());
  readonly emailInvalid = computed(
    () => this.submittedAttempt() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(this.email().trim())
  );
  readonly termsInvalid = computed(() => this.submittedAttempt() && !this.acceptedTerms());

  readonly fullNameFieldContract = computed<InteractionContract<FormFieldProps>>(() => ({
    id: 'reg-fullname-ff',
    type: 'FormField',
    props: {
      label: 'Full Name',
      required: true,
      error: this.fullNameInvalid() ? 'Full name is required' : undefined,
    },
  }));

  readonly fullNameContract = computed<InteractionContract<TextInputProps>>(() => ({
    id: 'reg-fullname',
    type: 'TextInput',
    props: {
      value: this.fullName(),
      placeholder: 'Enter full name',
      fluid: true,
      required: true,
      invalid: this.fullNameInvalid(),
      'aria-label': 'Full Name',
    },
  }));

  readonly emailFieldContract = computed<InteractionContract<FormFieldProps>>(() => ({
    id: 'reg-email-ff',
    type: 'FormField',
    props: {
      label: 'Corporate Email',
      required: true,
      error: this.emailInvalid() ? 'Valid corporate email required' : undefined,
    },
  }));

  readonly emailContract = computed<InteractionContract<TextInputProps>>(() => ({
    id: 'reg-email',
    type: 'TextInput',
    props: {
      type: 'email',
      value: this.email(),
      placeholder: 'user@company.com',
      fluid: true,
      required: true,
      invalid: this.emailInvalid(),
      'aria-label': 'Corporate Email',
    },
  }));

  readonly teamSizeFieldContract: InteractionContract<FormFieldProps> = {
    id: 'reg-team-ff',
    type: 'FormField',
    props: { label: 'Team Size (InputNumber)', hint: 'Between 1 and 5000 seats' },
  };

  readonly teamSizeContract = computed<InteractionContract<InputNumberProps>>(() => ({
    id: 'reg-team-size',
    type: 'InputNumber',
    props: {
      value: this.teamSize(),
      min: 1,
      max: 5000,
      step: 1,
      fluid: true,
      'aria-label': 'Team Size',
    },
  }));

  readonly regionFieldContract: InteractionContract<FormFieldProps> = {
    id: 'reg-region-ff',
    type: 'FormField',
    props: { label: 'Primary Region (Select)' },
  };

  readonly regionSelectContract = computed<InteractionContract<SelectProps>>(() => ({
    id: 'reg-region',
    type: 'Select',
    props: {
      value: this.region(),
      fluid: true,
      options: [
        { label: 'US East (Virginia)', value: 'us-east' },
        { label: 'EU West (Frankfurt)', value: 'eu-west' },
        { label: 'APAC (Tokyo)', value: 'ap-northeast' },
      ],
      'aria-label': 'Primary Region',
    },
  }));

  readonly tierFieldContract: InteractionContract<FormFieldProps> = {
    id: 'reg-tier-ff',
    type: 'FormField',
    props: { label: 'Workspace Plan Tier (RadioGroup)' },
  };

  readonly tierRadioContract = computed<InteractionContract<RadioGroupProps>>(() => ({
    id: 'reg-tier',
    type: 'RadioGroup',
    props: {
      value: this.planTier(),
      options: [
        { value: 'starter', label: 'Starter (Up to 10 users)' },
        { value: 'growth', label: 'Growth (Up to 100 users)' },
        { value: 'enterprise', label: 'Enterprise (Unlimited + Governance)' },
      ],
      'aria-label': 'Workspace Plan Tier',
    },
  }));

  readonly rolesFieldContract: InteractionContract<FormFieldProps> = {
    id: 'reg-roles-ff',
    type: 'FormField',
    props: { label: 'Assigned Roles (MultiSelect)' },
  };

  readonly rolesContract = computed<InteractionContract<MultiSelectProps>>(() => ({
    id: 'reg-roles',
    type: 'MultiSelect',
    props: {
      value: this.selectedRoles(),
      display: 'chip',
      filter: true,
      fluid: true,
      placeholder: 'Select workspace roles',
      options: [
        { label: 'System Architect', value: 'architect' },
        { label: 'Code Reviewer', value: 'reviewer' },
        { label: 'Security Auditor', value: 'auditor' },
        { label: 'Release Manager', value: 'release' },
      ],
      'aria-label': 'Assigned Roles',
    },
  }));

  readonly countryFieldContract: InteractionContract<FormFieldProps> = {
    id: 'reg-country-ff',
    type: 'FormField',
    props: { label: 'Country (Autocomplete)' },
  };

  readonly countryContract = computed<InteractionContract<AutocompleteProps>>(() => ({
    id: 'reg-country',
    type: 'Autocomplete',
    props: {
      value: this.country(),
      completeOnFocus: true,
      fluid: true,
      placeholder: 'Type to search country',
      suggestions: [
        'United States',
        'United Kingdom',
        'Germany',
        'United Arab Emirates',
        'Japan',
        'India',
      ],
      'aria-label': 'Country',
    },
  }));

  readonly industryFieldContract: InteractionContract<FormFieldProps> = {
    id: 'reg-industry-ff',
    type: 'FormField',
    props: { label: 'Industry Sector (Combobox)' },
  };

  readonly industryContract = computed<InteractionContract<ComboboxProps>>(() => ({
    id: 'reg-industry',
    type: 'Combobox',
    props: {
      value: this.industry(),
      editable: true,
      filter: true,
      fluid: true,
      placeholder: 'Choose or type industry',
      options: [
        'Financial Services',
        'Healthcare',
        'Enterprise SaaS',
        'Logistics',
        'Public Sector',
      ],
      'aria-label': 'Industry Sector',
    },
  }));

  readonly startDateFieldContract: InteractionContract<FormFieldProps> = {
    id: 'reg-startdate-ff',
    type: 'FormField',
    props: { label: 'Target Launch Date (DatePicker)' },
  };

  readonly startDateContract = computed<InteractionContract<DatePickerProps>>(() => ({
    id: 'reg-start-date',
    type: 'DatePicker',
    props: {
      value: this.startDate(),
      timezone: 'UTC',
      'aria-label': 'Target Launch Date',
    },
  }));

  readonly slotTimeFieldContract: InteractionContract<FormFieldProps> = {
    id: 'reg-slottime-ff',
    type: 'FormField',
    props: { label: 'Kickoff Time (TimePicker)' },
  };

  readonly slotTimeContract = computed<InteractionContract<TimePickerProps>>(() => ({
    id: 'reg-slot-time',
    type: 'TimePicker',
    props: {
      format: '24h',
      value: this.onboardingTime(),
      'aria-label': 'Kickoff Time',
    },
  }));

  readonly trialWindowFieldContract: InteractionContract<FormFieldProps> = {
    id: 'reg-trial-ff',
    type: 'FormField',
    props: { label: 'Evaluation Window (DateRangePicker)' },
  };

  readonly trialWindowContract = computed<InteractionContract<DateRangePickerProps>>(() => ({
    id: 'reg-trial-window',
    type: 'DateRangePicker',
    props: {
      startDate: '2026-12-03T00:00:00.000Z',
      endDate: '2026-12-17T00:00:00.000Z',
      timezone: 'UTC',
      'aria-label': 'Evaluation Window',
    },
  }));

  readonly notesFieldContract: InteractionContract<FormFieldProps> = {
    id: 'reg-notes-ff',
    type: 'FormField',
    props: { label: 'Migration Notes (Textarea)' },
  };

  readonly notesContract = computed<InteractionContract<TextareaProps>>(() => ({
    id: 'reg-notes',
    type: 'Textarea',
    props: {
      value: this.orgNotes(),
      rows: 3,
      autoResize: true,
      fluid: true,
      placeholder: 'Describe migration timeline',
      'aria-label': 'Migration Notes',
    },
  }));

  readonly richEditorContract: InteractionContract<RichTextEditorProps> = {
    id: 'reg-rich-editor',
    type: 'RichTextEditor',
    props: {
      toolbar: ['bold', 'italic', 'underline'],
      'aria-label': 'Workspace Welcome Bio',
    },
  };

  readonly avatarFieldContract: InteractionContract<FormFieldProps> = {
    id: 'reg-avatar-ff',
    type: 'FormField',
    props: { label: 'Organization Badge (FileInput)' },
  };

  readonly fileInputContract: InteractionContract<FileInputProps> = {
    id: 'reg-file-input',
    type: 'FileInput',
    props: {
      accept: '.png,.jpg,.svg',
      multiple: false,
      'aria-label': 'Upload organization badge',
    },
  };

  readonly docsFieldContract: InteractionContract<FormFieldProps> = {
    id: 'reg-docs-ff',
    type: 'FormField',
    props: { label: 'Compliance Artifacts (Dropzone)' },
  };

  readonly dropzoneContract: InteractionContract<DropzoneProps> = {
    id: 'reg-dropzone',
    type: 'Dropzone',
    props: {
      accept: '.pdf,.json',
      multiple: true,
      'aria-label': 'Drop compliance documents',
    },
  };

  readonly termsDividerContract: InteractionContract<DividerProps> = {
    id: 'reg-terms-divider',
    type: 'Divider',
    props: { orientation: 'horizontal', variant: 'solid' },
  };

  readonly termsContract = computed<InteractionContract<CheckboxProps>>(() => ({
    id: 'reg-terms',
    type: 'Checkbox',
    props: {
      checked: this.acceptedTerms(),
      required: true,
      invalid: this.termsInvalid(),
      errorText: this.termsInvalid() ? 'You must accept the enterprise terms' : undefined,
      label: 'I confirm workspace metadata governance and accessibility policies.',
    },
  }));

  readonly submitBtnContract: InteractionContract<ButtonProps> = {
    id: 'reg-submit-btn',
    type: 'Button',
    props: { label: 'Register Workspace', type: 'submit', severity: 'primary' },
  };

  readonly resetBtnContract: InteractionContract<ButtonProps> = {
    id: 'reg-reset-btn',
    type: 'Button',
    props: { label: 'Reset Form', type: 'button', variant: 'outlined', severity: 'secondary' },
  };

  readonly stateSnapshot = computed(() =>
    JSON.stringify(
      {
        fullName: this.fullName(),
        email: this.email(),
        teamSize: this.teamSize(),
        region: this.region(),
        planTier: this.planTier(),
        selectedRoles: this.selectedRoles(),
        country: this.country(),
        industry: this.industry(),
        topics: this.selectedTopics(),
        startDate: this.startDate(),
        onboardingTime: this.onboardingTime(),
        trialWindow: this.trialWindow(),
        avatarFiles: this.avatarFiles(),
        complianceDocs: this.complianceDocs(),
        acceptedTerms: this.acceptedTerms(),
      },
      null,
      2
    )
  );

  getTopicChipContract(topic: string): InteractionContract<ChipProps> {
    return {
      id: `reg-chip-${topic.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
      type: 'Chip',
      props: {
        label: topic,
        selected: this.selectedTopics().includes(topic),
      },
    };
  }

  toggleTopic(topic: string, selected: boolean): void {
    this.selectedTopics.update(curr =>
      selected ? (curr.includes(topic) ? curr : [...curr, topic]) : curr.filter(t => t !== topic)
    );
  }

  onAvatarSelect(files: File[]): void {
    this.avatarFiles.set(files.map(f => f.name));
  }

  onAvatarRemove(file: File): void {
    this.avatarFiles.update(curr => curr.filter(name => name !== file.name));
  }

  onDocsDrop(files: File[]): void {
    this.complianceDocs.update(curr => {
      const next = [...curr];
      for (const f of files) {
        if (!next.includes(f.name)) next.push(f.name);
      }
      return next;
    });
  }

  onDocsRemove(file: File): void {
    this.complianceDocs.update(curr => curr.filter(name => name !== file.name));
  }

  onSubmit(event: Event): void {
    event.preventDefault();
    this.submitRegistration();
  }

  submitRegistration(): void {
    this.submittedAttempt.set(true);
    if (this.fullNameInvalid() || this.emailInvalid() || this.termsInvalid()) {
      this.statusAlert.set({
        id: 'reg-error-alert',
        type: 'Alert',
        props: {
          severity: 'error',
          title: 'Registration Incomplete',
          message: 'Please resolve required fields and accept the workspace terms.',
          closable: true,
        },
      });
      return;
    }

    this.statusAlert.set({
      id: 'reg-success-alert',
      type: 'Alert',
      props: {
        severity: 'success',
        title: 'Workspace Provisioned',
        message: `Registered ${this.fullName()} (${this.planTier()}) in ${this.region()}.`,
        closable: true,
      },
    });
    this.toastService.success('Workspace Registered', `${this.fullName()} · ${this.planTier()}`);
  }

  resetForm(): void {
    this.submittedAttempt.set(false);
    this.fullName.set('');
    this.email.set('');
    this.teamSize.set(1);
    this.region.set('us-east');
    this.planTier.set('starter');
    this.selectedRoles.set([]);
    this.country.set('');
    this.industry.set('');
    this.selectedTopics.set([]);
    this.startDate.set('');
    this.onboardingTime.set('');
    this.trialWindow.set(null);
    this.orgNotes.set('');
    this.avatarFiles.set([]);
    this.complianceDocs.set([]);
    this.acceptedTerms.set(false);
    this.statusAlert.set(null);
    this.bioControl.setValue('');
  }
}
