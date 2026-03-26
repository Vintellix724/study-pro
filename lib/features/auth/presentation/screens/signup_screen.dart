// FILE: lib/features/auth/presentation/screens/signup_screen.dart
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../../../core/constants/app_strings.dart';
import '../../../core/widgets/app_button.dart';
import '../../../core/widgets/app_text_field.dart';
import '../providers/auth_provider.dart';

class SignupScreen extends ConsumerStatefulWidget {
  const SignupScreen({super.key});

  @override
  ConsumerState<SignupScreen> createState() => _SignupScreenState();
}

class _SignupScreenState extends ConsumerState<SignupScreen> {
  final _formKey = GlobalKey<FormState>();
  final _nameController = TextEditingController();
  final _emailController = TextEditingController();
  final _passwordController = TextEditingController();
  final _confirmPasswordController = TextEditingController();

  @override
  void dispose() {
    _nameController.dispose();
    _emailController.dispose();
    _passwordController.dispose();
    _confirmPasswordController.dispose();
    super.dispose();
  }

  void _onSignup() {
    if (_formKey.currentState!.validate()) {
      ref.read(authControllerProvider.notifier).signUp(
            _nameController.text.trim(),
            _emailController.text.trim(),
            _passwordController.text.trim(),
          );
    }
  }

  @override
  Widget build(BuildContext context) {
    final authState = ref.watch(authControllerProvider);

    ref.listen<AsyncValue>(authControllerProvider, (previous, next) {
      next.whenOrNull(
        error: (error, stackTrace) {
          ScaffoldMessenger.of(context).showSnackBar(
            SnackBar(content: Text(error.toString())),
          );
        },
      );
    });

    return Scaffold(
      appBar: AppBar(
        title: const Text(AppStrings.signup),
      ),
      body: SafeArea(
        child: SingleChildScrollView(
          padding: const EdgeInsets.all(24.0),
          child: Form(
            key: _formKey,
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                const Text(
                  "Naya Account Banaein",
                  style: TextStyle(fontSize: 24, fontWeight: FontWeight.bold),
                ),
                const SizedBox(height: 8),
                const Text(
                  "Apni details bharein aur StudyPro community ka hissa banein.",
                  style: TextStyle(color: Colors.grey),
                ),
                const SizedBox(height: 32),
                AppTextField(
                  label: "Poora Naam",
                  hint: "Apna naam daalein",
                  controller: _nameController,
                  prefixIcon: Icons.person_outline,
                  validator: (val) => (val == null || val.isEmpty) ? "Naam zaroori hai" : null,
                ),
                const SizedBox(height: 20),
                AppTextField(
                  label: "Email",
                  hint: AppStrings.emailHint,
                  controller: _emailController,
                  keyboardType: TextInputType.emailAddress,
                  prefixIcon: Icons.email_outlined,
                  validator: (val) =>
                      (val == null || !val.contains('@')) ? "Sahi email daalein" : null,
                ),
                const SizedBox(height: 20),
                AppTextField(
                  label: "Password",
                  hint: AppStrings.passwordHint,
                  controller: _passwordController,
                  isPassword: true,
                  prefixIcon: Icons.lock_outline,
                  validator: (val) =>
                      (val == null || val.length < 6) ? "Password chhota hai" : null,
                ),
                const SizedBox(height: 20),
                AppTextField(
                  label: "Confirm Password",
                  hint: "Password dobara daalein",
                  controller: _confirmPasswordController,
                  isPassword: true,
                  prefixIcon: Icons.lock_reset,
                  validator: (val) {
                    if (val == null || val.isEmpty) return "Confirm password zaroori hai";
                    if (val != _passwordController.text) return "Password match nahi kar rahe";
                    return null;
                  },
                ),
                const SizedBox(height: 32),
                AppButton(
                  text: AppStrings.signup,
                  isLoading: authState.isLoading,
                  onPressed: _onSignup,
                ),
                const SizedBox(height: 24),
                Row(
                  mainAxisAlignment: MainAxisAlignment.center,
                  children: [
                    const Text(AppStrings.alreadyAccount),
                    AppButton(
                      text: "Login",
                      type: ButtonType.text,
                      onPressed: () => context.pop(),
                    ),
                  ],
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}
// END: lib/features/auth/presentation/screens/signup_screen.dart
// NEXT: lib/features/analytics/presentation/screens/analytics_screen.dart
