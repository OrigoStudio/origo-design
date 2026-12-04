import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  inject,
  signal,
} from '@angular/core';
import { Router } from '@angular/router';
import { InteractionContract } from '@origostudio/core';
import {
  AlertComponent,
  AlertProps,
  ButtonComponent,
  ButtonGroupComponent,
  ButtonGroupProps,
  ButtonProps,
  CardComponent,
  CardProps,
  CheckboxComponent,
  CheckboxProps,
  ContainerComponent,
  ContainerProps,
  DividerComponent,
  DividerProps,
  FormFieldComponent,
  FormFieldProps,
  IconButtonComponent,
  IconButtonProps,
  LabelComponent,
  LabelProps,
  OrigoToastService,
  SelectComponent,
  SelectProps,
  StackComponent,
  StackProps,
  SwitchComponent,
  SwitchProps,
  TextInputComponent,
  TextInputProps,
} from '@origostudio/angular-renderer';

@Component({
  selector: 'admin-login-page',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ContainerComponent,
    CardComponent,
    StackComponent,
    DividerComponent,
    FormFieldComponent,
    LabelComponent,
    TextInputComponent,
    SelectComponent,
    CheckboxComponent,
    SwitchComponent,
    ButtonComponent,
    ButtonGroupComponent,
    IconButtonComponent,
    AlertComponent,
  ],
  template: `
    <origo-container [contract]="containerContract">
      <div class="auth-page" data-testid="login-page">
        <header class="auth-page__header">
          <h1 class="auth-page__title">Enterprise Sign-In (Epic 1 Flow)</h1>
          <p class="auth-page__subtitle">
            Exercises TextInput, Select, Checkbox, Switch, FormField, Label, Button (loading
            idempotency), ButtonGroup, IconButton, Divider, Card, Stack, and Alert inside Shadow
            DOM.
          </p>
        </header>

        <div class="auth-page__layout">
          <origo-card [contract]="loginCardContract">
            <form class="auth-form" (submit)="onSubmit($event)" novalidate>
              <origo-stack [contract]="formStackContract">
                @if (feedbackAlert(); as alert) {
                  <origo-alert [contract]="alert" (close)="feedbackAlert.set(null)" />
                }

                <origo-form-field [contract]="workspaceFieldContract">
                  <origo-select
                    [contract]="workspaceSelectContract()"
                    (valueChange)="workspace.set($any($event) || 'prod-us')"
                  />
                </origo-form-field>

                <origo-form-field [contract]="emailFieldContract()">
                  <origo-text-input
                    [contract]="emailInputContract()"
                    (valueChange)="onEmailChange($event)"
                  />
                </origo-form-field>

                @if (!enforceSso()) {
                  <div class="password-row">
                    <origo-label [contract]="passwordLabelContract" />
                    <div class="password-row__input-group">
                      <origo-text-input
                        class="password-row__input"
                        [contract]="passwordInputContract()"
                        (valueChange)="onPasswordChange($event)"
                      />
                      <origo-icon-button
                        [contract]="togglePasswordBtnContract()"
                        (click)="showPassword.set(!showPassword())"
                      />
                    </div>
                  </div>
                }

                <div class="auth-form__options">
                  <origo-checkbox
                    [contract]="rememberContract()"
                    (checkedChange)="rememberDevice.set($event)"
                  />
                  <origo-switch
                    [contract]="ssoSwitchContract()"
                    (checkedChange)="enforceSso.set($event)"
                  />
                </div>

                <div class="auth-form__actions">
                  <origo-button [contract]="submitButtonContract()" (action)="submitLogin()" />
                  <origo-button [contract]="registerLinkButtonContract" (action)="goToRegister()" />
                </div>

                <origo-divider [contract]="ssoDividerContract" />

                <origo-button-group [contract]="ssoGroupContract">
                  <origo-button
                    [contract]="ssoOktaContract"
                    (action)="onSsoProvider('Okta SAML')"
                  />
                  <origo-button
                    [contract]="ssoAzureContract"
                    (action)="onSsoProvider('Microsoft Entra ID')"
                  />
                  <origo-icon-button
                    [contract]="ssoKeyContract"
                    (click)="onSsoProvider('Passkey / WebAuthn')"
                  />
                </origo-button-group>
              </origo-stack>
            </form>
          </origo-card>

          <origo-card [contract]="stateCardContract">
            <div class="state-preview">
              <pre class="state-preview__json" data-testid="login-state-json">{{
                stateSnapshot()
              }}</pre>
            </div>
          </origo-card>
        </div>
      </div>
    </origo-container>
  `,
  styles: [
    `
      .auth-page {
        display: flex;
        flex-direction: column;
        gap: var(--origo-space-lg);
      }

      .auth-page__header {
        display: flex;
        flex-direction: column;
        gap: var(--origo-space-xs);
      }

      .auth-page__title {
        margin: 0;
        font-size: 1.5rem;
      }

      .auth-page__subtitle {
        margin: 0;
        color: var(--origo-color-text-secondary);
        max-inline-size: 66ch;
      }

      .auth-page__layout {
        display: grid;
        grid-template-columns: minmax(0, 1.4fr) minmax(0, 1fr);
        gap: var(--origo-space-lg);
        align-items: start;
      }

      @media (max-width: 960px) {
        .auth-page__layout {
          grid-template-columns: minmax(0, 1fr);
        }
      }

      .password-row {
        display: flex;
        flex-direction: column;
        gap: var(--origo-space-xs);
      }

      .password-row__input-group {
        display: flex;
        align-items: center;
        gap: var(--origo-space-sm);
      }

      .password-row__input {
        flex: 1 1 auto;
        min-inline-size: 0;
      }

      .auth-form__options {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: var(--origo-space-md);
      }

      .auth-form__actions {
        display: flex;
        flex-wrap: wrap;
        gap: var(--origo-space-sm);
      }

      .state-preview__json {
        margin: 0;
        padding-inline: var(--origo-space-md);
        padding-block: var(--origo-space-md);
        border-radius: var(--origo-radius-sm);
        background-color: var(--origo-color-surface-secondary);
        color: var(--origo-color-text-primary);
        font-size: var(--origo-font-size-xs);
        white-space: pre-wrap;
        word-break: break-word;
        overflow-x: auto;
      }
    `,
  ],
})
export class LoginPageComponent {
  private readonly toastService = inject(OrigoToastService);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);

  readonly workspace = signal('prod-us');
  readonly email = signal('charlie.dev@origo.studio');
  readonly password = signal('OrigoShowcase!2026');
  readonly showPassword = signal(false);
  readonly rememberDevice = signal(true);
  readonly enforceSso = signal(false);
  readonly submitting = signal(false);
  readonly submittedAttempt = signal(false);
  readonly feedbackAlert = signal<InteractionContract<AlertProps> | null>(null);

  private submitTimer?: ReturnType<typeof setTimeout>;

  constructor() {
    this.destroyRef.onDestroy(() => {
      if (this.submitTimer !== undefined) {
        clearTimeout(this.submitTimer);
      }
    });
  }

  readonly containerContract: InteractionContract<ContainerProps> = {
    id: 'login-container',
    type: 'Container',
    props: { fluid: true, padding: '0' },
  };

  readonly loginCardContract: InteractionContract<CardProps> = {
    id: 'login-card',
    type: 'Card',
    props: {
      title: 'Sign in to Origo Console',
      subtitle: 'Use demo credentials or clear fields to inspect validation states',
      elevation: 'md',
    },
  };

  readonly stateCardContract: InteractionContract<CardProps> = {
    id: 'login-state-card',
    type: 'Card',
    props: {
      title: 'Live Form Signal State',
      subtitle: 'Reflects real-time Shadow DOM primitive outputs',
      variant: 'outline',
    },
  };

  readonly formStackContract: InteractionContract<StackProps> = {
    id: 'login-form-stack',
    type: 'Stack',
    props: { direction: 'column', gap: 'var(--origo-space-md)' },
  };

  readonly workspaceFieldContract: InteractionContract<FormFieldProps> = {
    id: 'login-workspace-ff',
    type: 'FormField',
    props: {
      label: 'Tenant Environment',
      hint: 'Selects regional BADL control plane',
      required: true,
    },
  };

  readonly workspaceSelectContract = computed<InteractionContract<SelectProps>>(() => ({
    id: 'login-workspace-select',
    type: 'Select',
    props: {
      value: this.workspace(),
      fluid: true,
      filter: true,
      placeholder: 'Select tenant environment',
      'aria-label': 'Tenant Environment',
      options: [
        { label: 'Production · US-East', value: 'prod-us' },
        { label: 'Production · EU-Central', value: 'prod-eu' },
        { label: 'Staging · Sandbox', value: 'staging' },
      ],
    },
  }));

  readonly emailInvalid = computed(
    () => this.submittedAttempt() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(this.email().trim())
  );

  readonly passwordInvalid = computed(
    () => !this.enforceSso() && this.submittedAttempt() && this.password().trim().length < 8
  );

  readonly emailFieldContract = computed<InteractionContract<FormFieldProps>>(() => ({
    id: 'login-email-ff',
    type: 'FormField',
    props: {
      label: 'Work Email',
      required: true,
      error: this.emailInvalid() ? 'Enter a valid corporate email address' : undefined,
    },
  }));

  readonly emailInputContract = computed<InteractionContract<TextInputProps>>(() => ({
    id: 'login-email-input',
    type: 'TextInput',
    props: {
      type: 'email',
      value: this.email(),
      placeholder: 'name@company.com',
      required: true,
      fluid: true,
      invalid: this.emailInvalid(),
      errorText: this.emailInvalid() ? 'Valid email is required' : undefined,
      'aria-label': 'Work Email',
    },
  }));

  readonly passwordLabelContract: InteractionContract<LabelProps> = {
    id: 'login-password-label',
    type: 'Label',
    props: { text: 'Password', required: true },
  };

  readonly passwordInputContract = computed<InteractionContract<TextInputProps>>(() => ({
    id: 'login-password-input',
    type: 'TextInput',
    props: {
      type: this.showPassword() ? 'text' : 'password',
      value: this.password(),
      placeholder: 'Enter at least 8 characters',
      required: true,
      fluid: true,
      invalid: this.passwordInvalid(),
      errorText: this.passwordInvalid() ? 'Password must be at least 8 characters' : undefined,
      'aria-label': 'Password',
    },
  }));

  readonly togglePasswordBtnContract = computed<InteractionContract<IconButtonProps>>(() => ({
    id: 'login-toggle-pw',
    type: 'IconButton',
    props: {
      icon: this.showPassword() ? '🙈' : '👁️',
      variant: 'outlined',
      'aria-label': this.showPassword() ? 'Hide password' : 'Show password',
    },
  }));

  readonly rememberContract = computed<InteractionContract<CheckboxProps>>(() => ({
    id: 'login-remember-checkbox',
    type: 'Checkbox',
    props: {
      checked: this.rememberDevice(),
      label: 'Remember this device for 30 days',
    },
  }));

  readonly ssoSwitchContract = computed<InteractionContract<SwitchProps>>(() => ({
    id: 'login-sso-switch',
    type: 'Switch',
    props: {
      checked: this.enforceSso(),
      label: 'Enforce SSO',
    },
  }));

  readonly submitButtonContract = computed<InteractionContract<ButtonProps>>(() => ({
    id: 'login-submit-btn',
    type: 'Button',
    props: {
      label: this.submitting()
        ? 'Authenticating...'
        : this.enforceSso()
          ? 'Continue with SSO'
          : 'Sign In',
      type: 'submit',
      severity: 'primary',
      loading: this.submitting(),
    },
  }));

  readonly registerLinkButtonContract: InteractionContract<ButtonProps> = {
    id: 'login-go-register-btn',
    type: 'Button',
    props: {
      label: 'Create Account',
      type: 'button',
      variant: 'outlined',
      severity: 'secondary',
    },
  };

  readonly ssoDividerContract: InteractionContract<DividerProps> = {
    id: 'login-sso-divider',
    type: 'Divider',
    props: { orientation: 'horizontal', variant: 'dashed', content: 'OR FEDERATED SIGN-IN' },
  };

  readonly ssoGroupContract: InteractionContract<ButtonGroupProps> = {
    id: 'login-sso-group',
    type: 'ButtonGroup',
    props: { orientation: 'row', attached: false, 'aria-label': 'Federated identity providers' },
  };

  readonly ssoOktaContract: InteractionContract<ButtonProps> = {
    id: 'login-sso-okta',
    type: 'Button',
    props: { label: 'Okta SAML', variant: 'outlined' },
  };

  readonly ssoAzureContract: InteractionContract<ButtonProps> = {
    id: 'login-sso-entra',
    type: 'Button',
    props: { label: 'Microsoft Entra', variant: 'outlined' },
  };

  readonly ssoKeyContract: InteractionContract<IconButtonProps> = {
    id: 'login-sso-passkey',
    type: 'IconButton',
    props: { icon: '🔑', variant: 'outlined', 'aria-label': 'Sign in with Passkey' },
  };

  readonly stateSnapshot = computed(() =>
    JSON.stringify(
      {
        workspace: this.workspace(),
        email: this.email(),
        passwordLength: this.password().length,
        rememberDevice: this.rememberDevice(),
        enforceSso: this.enforceSso(),
        submitting: this.submitting(),
      },
      null,
      2
    )
  );

  onEmailChange(value: string): void {
    this.email.set(value);
  }

  onPasswordChange(value: string): void {
    this.password.set(value);
  }

  onSubmit(event: Event): void {
    event.preventDefault();
    this.submitLogin();
  }

  submitLogin(): void {
    if (this.submitting()) return;
    this.submittedAttempt.set(true);

    if (this.emailInvalid() || this.passwordInvalid()) {
      this.feedbackAlert.set({
        id: 'login-error-alert',
        type: 'Alert',
        props: {
          severity: 'error',
          title: 'Validation Failed',
          message: 'Please provide a valid work email and password before signing in.',
          closable: true,
        },
      });
      return;
    }

    this.submitting.set(true);
    this.feedbackAlert.set(null);

    const submittedEmail = this.email();
    const submittedWorkspace = this.workspace();

    this.submitTimer = setTimeout(() => {
      this.submitting.set(false);
      this.feedbackAlert.set({
        id: 'login-success-alert',
        type: 'Alert',
        props: {
          severity: 'success',
          title: 'Authenticated',
          message: `Signed in as ${submittedEmail} on tenant ${submittedWorkspace}.`,
          closable: true,
        },
      });
      this.toastService.success('Sign-In Complete', `Welcome back, ${submittedEmail}`);
    }, 600);
  }

  onSsoProvider(provider: string): void {
    this.toastService.info('SSO Redirect', `Initiating federated handshake with ${provider}`);
  }

  goToRegister(): void {
    void this.router.navigateByUrl('/auth/register');
  }
}
