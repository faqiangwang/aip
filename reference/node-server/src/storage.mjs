import fs from "node:fs";
import path from "node:path";

export class JsonFileStore {
  constructor({ dataDir }) {
    this.dataDir = dataDir;
    this.tasksFile = path.join(dataDir, "tasks.json");
    this.idempotencyFile = path.join(dataDir, "idempotency.json");
    this.auditFile = path.join(dataDir, "audit.log");
    this.ready = null;
    this.queue = Promise.resolve();
  }

  async init() {
    if (this.ready) {
      return this.ready;
    }

    this.ready = (async () => {
      await fs.promises.mkdir(this.dataDir, { recursive: true, mode: 0o700 });

      if (!fs.existsSync(this.tasksFile)) {
        await this.writeJsonAtomic(this.tasksFile, {});
      }

      if (!fs.existsSync(this.idempotencyFile)) {
        await this.writeJsonAtomic(this.idempotencyFile, {});
      }
    })();

    return this.ready;
  }

  async readJsonMap(filePath) {
    await this.init();
    const raw = await fs.promises.readFile(filePath, "utf8");
    return JSON.parse(raw);
  }

  async readTasks() {
    return this.readJsonMap(this.tasksFile);
  }

  async putTask(task) {
    return this.enqueue(async () => {
      const tasks = await this.readTasks();
      tasks[task.task_id] = task;
      await this.writeJsonAtomic(this.tasksFile, tasks);
      return task;
    });
  }

  async getTask(taskId) {
    const tasks = await this.readTasks();
    return tasks[taskId] || null;
  }

  async getIdempotencyRecord(recordKey) {
    const records = await this.readJsonMap(this.idempotencyFile);
    return records[recordKey] || null;
  }

  async reserveIdempotencyRecord(recordKey, record) {
    return this.enqueue(async () => {
      const records = await this.readJsonMap(this.idempotencyFile);
      const existing = records[recordKey];

      if (existing) {
        return {
          reserved: false,
          record: existing
        };
      }

      records[recordKey] = {
        ...record,
        status: "processing"
      };
      await this.writeJsonAtomic(this.idempotencyFile, records);

      return {
        reserved: true,
        record: records[recordKey]
      };
    });
  }

  async completeIdempotencyRecord(recordKey, record) {
    return this.enqueue(async () => {
      const records = await this.readJsonMap(this.idempotencyFile);
      records[recordKey] = record;
      await this.writeJsonAtomic(this.idempotencyFile, records);
      return record;
    });
  }

  async appendAudit(event) {
    await this.init();
    await fs.promises.appendFile(this.auditFile, `${JSON.stringify(event)}\n`, {
      encoding: "utf8",
      mode: 0o600
    });
  }

  enqueue(operation) {
    const next = this.queue.then(operation, operation);
    this.queue = next.catch(() => {});
    return next;
  }

  async writeJsonAtomic(filePath, value) {
    const tempPath = `${filePath}.${process.pid}.tmp`;
    await fs.promises.writeFile(tempPath, `${JSON.stringify(value, null, 2)}\n`, {
      encoding: "utf8",
      mode: 0o600
    });
    await fs.promises.rename(tempPath, filePath);
  }
}
