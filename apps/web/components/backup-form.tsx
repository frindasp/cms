"use client";

import { useForm, type Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@workspace/ui/components/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  FormDescription,
} from "@workspace/ui/components/form";
import { Input } from "@workspace/ui/components/input";
import { PasswordInput } from "@workspace/ui/components/password-input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@workspace/ui/components/select";
import { toast } from "sonner";
import { Alert, AlertDescription, AlertTitle } from "@workspace/ui/components/alert";
import { AlertCircle, CheckCircle2, Server, Database as DbIcon, ShieldCheck, Leaf } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "@/components/language-provider";
import { Card, CardContent } from "@workspace/ui/components/card";
import { CountdownProgress } from "@/components/countdown-progress";

import { DB_CONFIG } from "@/lib/db-config";

export const databaseTypes = [
  { id: "TIDB", name: "TiDB", icon: Server },
  { id: "SUPABASE", name: "Supabase (PostgreSQL)", icon: ShieldCheck },
] as const;

export const backupPresets = [
  {
    name: "Supabase Cloud",
    databaseType: "SUPABASE" as const,
    host: DB_CONFIG.SUPABASE.host,
    port: DB_CONFIG.SUPABASE.port,
    databaseName: DB_CONFIG.SUPABASE.db,
    username: DB_CONFIG.SUPABASE.user,
    password: DB_CONFIG.SUPABASE.pass,
    options: JSON.stringify({
      ssl: {
        rejectUnauthorized: false
      }
    }, null, 2),
  },
  {
    name: "TiDB Cloud Production",
    databaseType: "TIDB" as const,
    host: DB_CONFIG.TIDB.host,
    port: DB_CONFIG.TIDB.port,
    databaseName: DB_CONFIG.TIDB.db,
    username: DB_CONFIG.TIDB.user,
    password: DB_CONFIG.TIDB.pass,
    options: JSON.stringify({
      ssl: {
        minVersion: "TLSv1.2",
        rejectUnauthorized: true
      }
    }, null, 2),
  }
];



const backupSchema = z.object({

  name: z.string().min(2, "Name must be at least 2 characters"),
  databaseType: z.enum(["TIDB", "SUPABASE"]),
  host: z.string().min(1, "Host is required"),
  port: z.coerce.number().int().positive("Port must be a positive integer"),
  databaseName: z.string().min(1, "Database name is required"),
  username: z.string().min(1, "Username is required"),
  password: z.string().min(1, "Password is required"),
  options: z.string().optional(),
});

export type BackupFormValues = z.infer<typeof backupSchema>;
export type BackupSubmitValues = Omit<BackupFormValues, "options"> & { options?: unknown };

interface BackupInitialData {
  name?: string | null;
  databaseType?: "TIDB" | "SUPABASE" | null;
  host?: string | null;
  port?: number | null;
  databaseName?: string | null;
  username?: string | null;
  password?: string | null;
  options?: unknown;
}

interface BackupFormProps {
  initialData?: BackupInitialData;
  onSubmit: (values: BackupSubmitValues) => Promise<void>;
  isLoading?: boolean;
}

export function BackupForm({ initialData, onSubmit, isLoading }: BackupFormProps) {
  const { t } = useTranslation();
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<boolean>(false);

  const form = useForm<BackupFormValues>({
    resolver: zodResolver(backupSchema) as unknown as Resolver<BackupFormValues>,
    defaultValues: {
      name: initialData?.name || "",
      databaseType: initialData?.databaseType || "TIDB",
      host: initialData?.host || "",
      port: initialData?.port || 3306,
      databaseName: initialData?.databaseName || "",
      username: initialData?.username || "",
      password: initialData?.password || "",
      options: initialData?.options ? JSON.stringify(initialData.options, null, 2) : "",
    },
  });

  const [isTesting, setIsTesting] = useState(false);

  const onTestConnection = async () => {
    setIsTesting(true);
    const values = form.getValues();
    
    const toastId = toast.loading("Testing Connection", { 
      description: <CountdownProgress initialCount={20} text={`Connecting to ${values.databaseType} server...`} /> 
    });
    
    try {
      // Parse options if present
      let parsedOptions = null;
      if (values.options) {
        try {
          parsedOptions = JSON.parse(values.options);
        } catch (e) {
          throw new Error("Invalid JSON in Options field");
        }
      }

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 20000);

      try {
        const res = await fetch("/api/backup/test", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...values, options: parsedOptions }),
          signal: controller.signal,
        });
        clearTimeout(timeoutId);

        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Connection failed");

        toast.success("Connection test successful!", {
          id: toastId,
          description: `Successfully connected to ${values.databaseType} server.`,
        });
      } catch (err: unknown) {
        if (err instanceof Error && err.name === 'AbortError') {
          throw new Error("Connection testing timed out after 20 seconds.");
        }
        throw err;
      }
    } catch (err: unknown) {
      toast.error("Connection test failed", {
        id: toastId,
        description: err instanceof Error ? err.message : String(err),
      });
    } finally {
      setIsTesting(false);
    }
  };

  const selectedType = form.watch("databaseType");


  // Update default port based on type
  const handleTypeChange = (type: string) => {
    if (type === "TIDB" || type === "SUPABASE") {
      form.setValue("databaseType", type);
      form.setValue("port", type === "TIDB" ? 3306 : 5432);
    }
  };

  return (
    <Form {...form}>
      <form 
        onSubmit={form.handleSubmit(async (values) => {
          setError(null);
          setSuccess(false);
          try {
            // Parse options if present
            let parsedOptions = null;
            if (values.options) {
              try {
                parsedOptions = JSON.parse(values.options);
              } catch (e) {
                throw new Error("Invalid JSON in Options field");
              }
            }
            
            await onSubmit({ ...values, options: parsedOptions });
            setSuccess(true);
            toast.success(initialData ? "Configuration updated" : "Configuration created", {
              description: `Database ${values.name} has been ${initialData ? "updated" : "saved"}.`,
            });
          } catch (err: unknown) {
            const message = err instanceof Error ? err.message : "";
            setError(message || "Something went wrong. Please try again.");
            toast.error("Operation failed", {
              description: message || "An unexpected error occurred.",
            });
          }
        })} 
        className="flex flex-col h-full min-h-0 space-y-4"
      >
        {error && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>Error</AlertTitle>
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {success && (
          <Alert className="border-emerald-500/50 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400">
            <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
            <AlertTitle>Success</AlertTitle>
            <AlertDescription>
              {initialData ? "Configuration has been updated." : "Configuration has been created."}
            </AlertDescription>
          </Alert>
        )}

        {!initialData && (
          <div className="space-y-2 shrink-0">
            <FormLabel>Fill from Template</FormLabel>
            <div className="flex flex-wrap gap-2">
              {backupPresets.map((preset) => (
                <Button
                  key={preset.name}
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    form.reset(preset);
                    toast.info(`Filled with ${preset.name} template`);
                  }}
                >
                  <DbIcon className="mr-2 h-4 w-4" />
                  {preset.name}
                </Button>
              ))}
            </div>
            <FormDescription>Choose a pre-defined template to quickly fill the form.</FormDescription>
          </div>
        )}

        <div className="flex-1 min-h-0 overflow-y-auto pr-1">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

          <Card className="md:col-span-2">
            <CardContent className="pt-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Configuration Name</FormLabel>
                      <FormControl>
                        <Input placeholder="Production DB Backup" {...field} />
                      </FormControl>
                      <FormDescription>A friendly name for this backup configuration.</FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="databaseType"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Database Type</FormLabel>
                      <Select 
                        onValueChange={(val) => handleTypeChange(val)} 
                        value={field.value}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select database type" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {databaseTypes.map((type) => (
                            <SelectItem key={type.id} value={type.id}>
                              <div className="flex items-center gap-2">
                                <type.icon className="h-4 w-4" />
                                {type.name}
                              </div>
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </CardContent>
          </Card>

          <FormField
            control={form.control}
            name="host"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Host / Endpoint</FormLabel>
                <FormControl>
                  <Input placeholder="localhost" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="port"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Port</FormLabel>
                <FormControl>
                  <Input type="number" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="databaseName"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Database Name</FormLabel>
                <FormControl>
                  <Input placeholder="my_database" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="username"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Username</FormLabel>
                <FormControl>
                  <Input placeholder="root" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="password"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Password</FormLabel>
                <FormControl>
                  <PasswordInput {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="options"
            render={({ field }) => (
              <FormItem className="md:col-span-2">
                <FormLabel>Extra Options (JSON)</FormLabel>
                <FormControl>
                  <Input 
                    placeholder='{ "ssl": true }' 
                    {...field} 
                  />
                </FormControl>
                <FormDescription>Additional connection options in JSON format.</FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        </div>

        <div className="flex gap-4 pt-4 border-t shrink-0">
          <Button 
            type="button" 
            variant="outline" 
            className="flex-1" 
            onClick={onTestConnection}
            disabled={isTesting || isLoading}
          >
            {isTesting ? "Testing..." : "Test Connection"}
          </Button>
          <Button type="submit" className="flex-1" disabled={isLoading || isTesting}>
            {isLoading ? t.common.saving : initialData ? t.backup.editTitle : t.backup.createTitle}
          </Button>
        </div>
      </form>

    </Form>
  );
}
