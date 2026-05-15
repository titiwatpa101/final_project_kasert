import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  OneToMany,
} from 'typeorm';
import { Analysis } from '../history/analysis.entity';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', unique: true })
  email: string;

  @Column({ type: 'varchar', nullable: true })
  password: string | null;

  @Column({ type: 'varchar' })
  name: string;

  @Column({ type: 'varchar', nullable: true, unique: true })
  google_id: string | null;

  @Column({ type: 'text', nullable: true })
  avatar: string | null;

  // ✅ Reset password fields
  @Column({ type: 'varchar', nullable: true })
  reset_token: string | null;

  @Column({ type: 'timestamp', nullable: true })
  reset_token_expires: Date | null;

  @CreateDateColumn()
  created_at: Date;

  @OneToMany(() => Analysis, (analysis) => analysis.user)
  analyses: Analysis[];
}
