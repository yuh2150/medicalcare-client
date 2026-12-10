import { doctorApi } from './doctorApi';
import { toPublicDoctor } from './models';
import { specialistApi } from './specialistApi';
import { newsApi } from './newsApi';
export const fetchSpecialists = async () =>
  (await specialistApi.getSpecialists({ page: 1, limit: 6 })).data;
export const fetchDoctors = async () =>
  (await doctorApi.getDoctors({ page: 1, limit: 6 })).data.map(toPublicDoctor);
export const homeApi = {
  async getHomeData() {
    const [featuredSpecialists, featuredDoctors, news] = await Promise.all([
      fetchSpecialists(),
      fetchDoctors(),
      newsApi.list({ page: 1, limit: 3 }),
    ]);
    return { featuredSpecialists, featuredDoctors, latestNews: news.data };
  },
};
