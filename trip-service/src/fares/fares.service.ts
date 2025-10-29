import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class FaresService {
    constructor(private readonly prisma: PrismaService) {}
    
    async getCurrentFare() {
        const now = new Date();
        const currentTime = now.toTimeString().slice(0, 8); 
        const today = now.toISOString().split('T')[0]; 
        
        const holiday = await this.prisma.holiday.findFirst({
            where: {
                date: {
                    gte: new Date(`${today}T00:00:00`),
                    lt: new Date(`${today}T23:59:59`),
                },
            },
        });
        
        if (holiday) {
            return await this.prisma.fares.findFirst({
                where: { type: 'holiday' },
            });
        }
        
        const fares = await this.prisma.fares.findMany({
            where: {
                OR: [{ type: 'regular' }, { type: 'night' }],
            },
        });
        
        const currentFare = fares.find((fare) => {
            const start = new Date(`${today}T${fare.startTime.toTimeString().slice(0, 8)}`);
            const end = new Date(`${today}T${fare.endTime.toTimeString().slice(0, 8)}`);
            
            if (end < start) {
                return now >= start || now <= end;
            }
            
            return now >= start && now <= end;
        });
        
        return currentFare;
  }

}
