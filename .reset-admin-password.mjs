import nextEnv from "@next/env";
import { createClient } from "@supabase/supabase-js";
import { createInterface } from "node:readline/promises";
import { stdin, stdout } from "node:process";
import { Writable } from "node:stream";

const targetUserId = "c5110cde-b9de-4466-ac71-49cb9f7d3e82";

function readHidden(prompt) {
  if (!stdin.isTTY || typeof stdin.setRawMode !== "function") {
    throw new Error("Run this script from an interactive terminal.");
  }

  const silentOutput = new Writable({
    write(_chunk, _encoding, callback) {
      callback();
    },
  });
  Object.defineProperty(silentOutput, "isTTY", { value: true });

  const input = createInterface({
    input: stdin,
    output: silentOutput,
    terminal: true,
    historySize: 0,
  });

  stdout.write(prompt);
  return input.question("").finally(() => {
    input.close();
    if (stdout.writable) {
      stdout.write("\n");
    }
  });
}

async function main() {
  if (!process.argv.includes("--authorize-password-change")) {
    console.error("Not executed: the required authorization flag is missing.");
    process.exitCode = 1;
    return;
  }

  const { loadEnvConfig } = nextEnv;
  loadEnvConfig(process.cwd());

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceRoleKey || serviceRoleKey.startsWith("sb_publishable_")) {
    console.error("Required server-side Supabase configuration is unavailable.");
    process.exitCode = 1;
    return;
  }

  const supabase = createClient(url, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      detectSessionInUrl: false,
      persistSession: false,
    },
  });

  const { data: before, error: lookupError } = await supabase.auth.admin.getUserById(targetUserId);
  if (lookupError || before.user.id !== targetUserId) {
    console.error("Target account verification failed; no password was changed.");
    process.exitCode = 1;
    return;
  }

  let newPassword = "";
  let repeatedPassword = "";

  try {
    newPassword = await readHidden("Nouveau mot de passe (saisie masquée) : ");
    repeatedPassword = await readHidden("Confirmez le nouveau mot de passe (saisie masquée) : ");

    if (!newPassword || newPassword !== repeatedPassword) {
      console.error("The password is empty or the two entries do not match; no change was made.");
      process.exitCode = 1;
      return;
    }

    const confirmation = createInterface({ input: stdin, output: stdout });
    const answer = await confirmation.question(
      `Le mot de passe de l’utilisateur cible va être modifié. Tapez RESET pour confirmer : `,
    );
    confirmation.close();

    if (answer !== "RESET") {
      console.log("Cancelled; no password was changed.");
      return;
    }

    const { data: updated, error: updateError } = await supabase.auth.admin.updateUserById(
      targetUserId,
      { password: newPassword },
    );
    if (updateError || updated.user.id !== targetUserId) {
      console.error("Supabase did not confirm the password update.", {
        code: updateError?.code ?? null,
        status: updateError?.status ?? null,
      });
      process.exitCode = 1;
      return;
    }

    const { data: verified, error: verifyError } =
      await supabase.auth.admin.getUserById(targetUserId);
    if (verifyError || verified.user.id !== targetUserId || verified.user.updated_at !== updated.user.updated_at) {
      console.error("The password update could not be verified.");
      process.exitCode = 1;
      return;
    }

    console.log("Password update and target account verification succeeded.");
  } finally {
    newPassword = "";
    repeatedPassword = "";
  }
}

main().catch(() => {
  console.error("The password reset did not complete; no credentials were written to logs.");
  process.exitCode = 1;
});
