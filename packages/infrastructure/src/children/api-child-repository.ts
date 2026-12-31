import type { ApiClient } from "@app/api";
import type { ChildReader } from "@app/application";
import type { Child, IconName } from "@app/domain";

export class ApiChildRepository implements ChildReader {
  constructor(private readonly client: ApiClient, private readonly familyId: string) {}

  async list(): Promise<Child[]> {
    const { data, error } = await this.client.GET("/children");
    if (error) throw new Error(error.message);
    if (!data) throw new Error("A API não devolveu a lista de crianças.");
    return data.items.map((child) => ({
      id: child.id,
      familyId: this.familyId,
      name: child.name,
      birthYear: child.birthYear,
      grade: child.grade,
      avatar: child.avatar as IconName,
      color: child.color,
    }));
  }
}
